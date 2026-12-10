import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import * as fs from 'fs';
import * as path from 'path';
import { randomUUID } from 'crypto';

@Injectable()
export class UploadsService {
  private readonly logger = new Logger(UploadsService.name);
  private s3Client: S3Client | null = null;
  private bucketName: string | null = null;
  private region: string | null = null;
  private readonly localMediaDir = path.join(__dirname, '..', '..', '..', 'media');

  constructor() {
    this.initializeStorage();
  }

  private initializeStorage() {
    const bucket = process.env.AWS_S3_BUCKET;
    const accessKey = process.env.AWS_ACCESS_KEY_ID;
    const secretKey = process.env.AWS_SECRET_ACCESS_KEY;
    const region = process.env.AWS_REGION || 'eu-west-1';

    if (bucket && accessKey && secretKey) {
      this.logger.log('AWS S3 configurations detected. Initializing S3 storage engine.');
      this.s3Client = new S3Client({
        region,
        credentials: {
          accessKeyId: accessKey,
          secretAccessKey: secretKey,
        },
      });
      this.bucketName = bucket;
      this.region = region;
    } else {
      this.logger.log(`AWS S3 config missing. Initializing Local storage engine at path: ${this.localMediaDir}`);
      // Ensure media folder exists
      if (!fs.existsSync(this.localMediaDir)) {
        fs.mkdirSync(this.localMediaDir, { recursive: true });
      }
    }
  }

  async uploadFile(file: Express.Multer.File): Promise<{ filePath: string; originalName: string }> {
    const sanitizedName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    const uniqueFilename = `${randomUUID()}-${sanitizedName}`;

    if (this.s3Client && this.bucketName) {
      try {
        this.logger.log(`Uploading file "${file.originalname}" to S3 bucket "${this.bucketName}"...`);
        const command = new PutObjectCommand({
          Bucket: this.bucketName,
          Key: uniqueFilename,
          Body: file.buffer,
          ContentType: file.mimetype,
        });

        await this.s3Client.send(command);
        const s3Url = `https://${this.bucketName}.s3.${this.region}.amazonaws.com/${uniqueFilename}`;
        this.logger.log(`S3 Upload successful: ${s3Url}`);
        return {
          filePath: s3Url,
          originalName: file.originalname,
        };
      } catch (err) {
        this.logger.error('S3 Upload failed. Falling back to local disk storage...', err.message);
      }
    }

    // Local Storage Fallback
    try {
      this.logger.log(`Saving file "${file.originalname}" to local media directory...`);
      if (!fs.existsSync(this.localMediaDir)) {
        fs.mkdirSync(this.localMediaDir, { recursive: true });
      }

      const targetPath = path.join(this.localMediaDir, uniqueFilename);
      fs.writeFileSync(targetPath, file.buffer);

      const localPath = `/api/uploads/media/${uniqueFilename}`;
      this.logger.log(`Local save successful: ${localPath}`);
      return {
        filePath: localPath,
        originalName: file.originalname,
      };
    } catch (err) {
      this.logger.error('Local file write failed.', err.message);
      throw new Error(`Failed to save file: ${err.message}`);
    }
  }

  validateFileSignature(file: Express.Multer.File): void {
    const bytes = file.buffer;
    const ext = path.extname(file.originalname).toLowerCase();
    const valid = !!bytes && (
      (ext === '.pdf' && bytes.subarray(0, 5).toString('ascii') === '%PDF-') ||
      (ext === '.png' && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) ||
      ((ext === '.jpg' || ext === '.jpeg') && bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) ||
      (ext === '.webp' && bytes.subarray(0, 4).toString('ascii') === 'RIFF' && bytes.subarray(8, 12).toString('ascii') === 'WEBP')
    );
    if (!valid) {
      throw new BadRequestException('The uploaded file content does not match an allowed PDF or image type.');
    }
  }

  getLocalFilePath(filename: string): string {
    if (!filename || typeof filename !== 'string') {
      throw new BadRequestException('A valid filename is required');
    }

    // Block path traversal sequences, directory separators, and null bytes
    if (filename.includes('..') || filename.includes('/') || filename.includes('\\') || filename.includes('\0')) {
      throw new BadRequestException('Invalid filename containing path traversal characters');
    }

    const safeFilename = path.basename(filename);
    if (!safeFilename || safeFilename !== filename) {
      throw new BadRequestException('Invalid filename format');
    }

    const resolvedMediaDir = path.resolve(this.localMediaDir);
    const resolvedPath = path.resolve(resolvedMediaDir, safeFilename);

    // Ensure the resolved target path is strictly within the allowed media folder
    if (!resolvedPath.startsWith(resolvedMediaDir + path.sep)) {
      throw new NotFoundException('The requested file could not be found.');
    }

    if (!fs.existsSync(resolvedPath)) {
      throw new NotFoundException('The requested file could not be found.');
    }

    const stat = fs.statSync(resolvedPath);
    if (!stat.isFile()) {
      throw new NotFoundException('The requested file could not be found.');
    }

    return resolvedPath;
  }
}
