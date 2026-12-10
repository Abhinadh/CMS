import { Test, TestingModule } from '@nestjs/testing';
import { UploadsService } from './uploads.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import * as path from 'path';
import * as fs from 'fs';

describe('UploadsService Path Traversal Protection', () => {
  let service: UploadsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UploadsService],
    }).compile();

    service = module.get<UploadsService>(UploadsService);
  });

  it('should reject filenames containing relative directory traversal (..)', () => {
    expect(() => service.getLocalFilePath('../.env')).toThrow(BadRequestException);
    expect(() => service.getLocalFilePath('..\\..\\.env')).toThrow(BadRequestException);
    expect(() => service.getLocalFilePath('foo/../../../etc/passwd')).toThrow(BadRequestException);
  });

  it('should reject filenames containing slashes or backslashes', () => {
    expect(() => service.getLocalFilePath('subfolder/test.png')).toThrow(BadRequestException);
    expect(() => service.getLocalFilePath('subfolder\\test.png')).toThrow(BadRequestException);
  });

  it('should reject empty or null-byte filenames', () => {
    expect(() => service.getLocalFilePath('')).toThrow(BadRequestException);
    expect(() => service.getLocalFilePath('file.png\0.jpg')).toThrow(BadRequestException);
  });

  it('should throw NotFoundException for non-existent files in media directory', () => {
    expect(() => service.getLocalFilePath('non-existent-image-12345.png')).toThrow(NotFoundException);
  });
});
