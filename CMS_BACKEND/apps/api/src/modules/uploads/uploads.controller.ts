import {
  Controller,
  Post,
  Get,
  Param,
  Res,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import * as mime from 'mime-types';
import { UploadsService } from './uploads.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { ResponseService } from '../../shared/response.service';

import * as fs from 'fs';
import * as path from 'path';

@Controller('api/uploads')
export class UploadsController {
  constructor(
    private readonly uploadsService: UploadsService,
    private readonly responseService: ResponseService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('uploads.write')
  @UseInterceptors(FileInterceptor('file', {
    limits: { fileSize: 10 * 1024 * 1024, files: 1 },
    fileFilter: (_request, file, callback) => {
      const allowed: Record<string, string[]> = {
        '.pdf': ['application/pdf'],
        '.png': ['image/png'],
        '.jpg': ['image/jpeg'],
        '.jpeg': ['image/jpeg'],
        '.webp': ['image/webp'],
      };
      const extension = path.extname(file.originalname).toLowerCase();
      if (allowed[extension]?.includes(file.mimetype.toLowerCase())) callback(null, true);
      else callback(new BadRequestException('Only PDF, PNG, JPG, and WEBP files are accepted.'), false);
    },
  }))
  async uploadFile(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No file was uploaded.');
    }

    this.uploadsService.validateFileSignature(file);
    
    const result = await this.uploadsService.uploadFile(file);
    return this.responseService.success(result, 'File uploaded successfully');
  }

  @Get('media/:filename')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('uploads.read')
  async getUploadedFile(@Param('filename') filename: string, @Res() res: Response) {
    try {
      const filePath = this.uploadsService.getLocalFilePath(filename);
      const mimeType = mime.lookup(filePath) || 'application/octet-stream';
      const safeBasename = path.basename(filePath).replace(/["\r\n]/g, '');
      
      res.setHeader('Content-Type', mimeType);
      res.setHeader('Content-Disposition', `attachment; filename="${safeBasename}"`);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      
      const fileStream = fs.createReadStream(filePath);
      fileStream.on('error', () => {
        if (!res.headersSent) {
          res.status(404).json({ success: false, message: 'The requested file could not be found.' });
        }
      });
      fileStream.pipe(res);
    } catch (error: any) {
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }
      throw new NotFoundException('The requested file could not be found.');
    }
  }
}
