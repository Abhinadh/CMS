import { Test, TestingModule } from '@nestjs/testing';
import { FormsService } from '../services/forms.service';
import { FormSchemaService } from '../services/form-schema.service';
import { FormsRepository } from '../repositories/forms.repository';
import { ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { Status } from '@prisma/client';

const mockFormRepository = {
  findBySlug: jest.fn(),
  findById: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  findMany: jest.fn(),
};

describe('FormsService & FormSchemaService', () => {
  let service: FormsService;
  let schemaService: FormSchemaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FormsService,
        FormSchemaService,
        { provide: FormsRepository, useValue: mockFormRepository },
      ],
    }).compile();

    service = module.get<FormsService>(FormsService);
    schemaService = module.get<FormSchemaService>(FormSchemaService);
    jest.clearAllMocks();
  });

  describe('FormSchemaService validation', () => {
    it('should throw BadRequestException if schema is not an object', () => {
      expect(() => schemaService.validateSchema('invalid')).toThrow(BadRequestException);
    });

    it('should throw BadRequestException if layout is not an object', () => {
      const invalidLayoutSchema = {
        layout: 'invalid-string',
        fields: [],
      };
      expect(() => schemaService.validateSchema(invalidLayoutSchema)).toThrow(BadRequestException);
    });

    it('should throw BadRequestException if fields key is missing or not array', () => {
      expect(() => schemaService.validateSchema({ layout: {} })).toThrow(BadRequestException);
      expect(() => schemaService.validateSchema({ fields: 'not-array' })).toThrow(BadRequestException);
    });

    it('should throw BadRequestException if a field is missing string id/name/label/type', () => {
      const missingId = { fields: [{ name: 'name', label: 'Label', type: 'TEXT' }] };
      const missingName = { fields: [{ id: '1', label: 'Label', type: 'TEXT' }] };
      const missingLabel = { fields: [{ id: '1', name: 'name', type: 'TEXT' }] };
      const missingType = { fields: [{ id: '1', name: 'name', label: 'Label' }] };

      expect(() => schemaService.validateSchema(missingId)).toThrow(BadRequestException);
      expect(() => schemaService.validateSchema(missingName)).toThrow(BadRequestException);
      expect(() => schemaService.validateSchema(missingLabel)).toThrow(BadRequestException);
      expect(() => schemaService.validateSchema(missingType)).toThrow(BadRequestException);
    });

    it('should throw BadRequestException for duplicate field IDs or names', () => {
      const dupId = {
        fields: [
          { id: '1', name: 'field1', label: 'Label 1', type: 'TEXT' },
          { id: '1', name: 'field2', label: 'Label 2', type: 'TEXT' },
        ],
      };
      const dupName = {
        fields: [
          { id: '1', name: 'field1', label: 'Label 1', type: 'TEXT' },
          { id: '2', name: 'field1', label: 'Label 2', type: 'TEXT' },
        ],
      };

      expect(() => schemaService.validateSchema(dupId)).toThrow(BadRequestException);
      expect(() => schemaService.validateSchema(dupName)).toThrow(BadRequestException);
    });

    it('should throw BadRequestException if field type is unsupported', () => {
      const unsupportedType = {
        fields: [{ id: '1', name: 'field1', label: 'Label 1', type: 'COMPLEX_GRID' }],
      };
      expect(() => schemaService.validateSchema(unsupportedType)).toThrow(BadRequestException);
    });

    it('should throw BadRequestException if option-based field does not have options or contains empty options', () => {
      const missingOptions = {
        fields: [{ id: '1', name: 'field1', label: 'Label 1', type: 'SELECT' }],
      };
      const emptyOptions = {
        fields: [{ id: '1', name: 'field1', label: 'Label 1', type: 'SELECT', options: [] }],
      };

      expect(() => schemaService.validateSchema(missingOptions)).toThrow(BadRequestException);
      expect(() => schemaService.validateSchema(emptyOptions)).toThrow(BadRequestException);
    });

    it('should throw BadRequestException if options are present on non-option field types', () => {
      const textWithOptions = {
        fields: [{ id: '1', name: 'field1', label: 'Label 1', type: 'TEXT', options: [{ id: '1', label: 'A', value: 'a' }] }],
      };
      expect(() => schemaService.validateSchema(textWithOptions)).toThrow(BadRequestException);
    });

    it('should throw BadRequestException if option is missing id/label/value or has duplicated option ids', () => {
      const missingOptId = {
        fields: [{ id: '1', name: 'field1', label: 'Label 1', type: 'SELECT', options: [{ label: 'A', value: 'a' }] }],
      };
      const missingOptLabel = {
        fields: [{ id: '1', name: 'field1', label: 'Label 1', type: 'SELECT', options: [{ id: 'opt1', value: 'a' }] }],
      };
      const missingOptValue = {
        fields: [{ id: '1', name: 'field1', label: 'Label 1', type: 'SELECT', options: [{ id: 'opt1', label: 'A' }] }],
      };
      const dupOptId = {
        fields: [{
          id: '1',
          name: 'field1',
          label: 'Label 1',
          type: 'SELECT',
          options: [
            { id: 'opt1', label: 'A', value: 'a' },
            { id: 'opt1', label: 'B', value: 'b' },
          ],
        }],
      };

      expect(() => schemaService.validateSchema(missingOptId)).toThrow(BadRequestException);
      expect(() => schemaService.validateSchema(missingOptLabel)).toThrow(BadRequestException);
      expect(() => schemaService.validateSchema(missingOptValue)).toThrow(BadRequestException);
      expect(() => schemaService.validateSchema(dupOptId)).toThrow(BadRequestException);
    });

    it('should validate correctly for a proper valid schema object', () => {
      const validSchema = {
        layout: { columns: 2, labelPosition: 'top' },
        fields: [
          {
            id: 'field_1',
            type: 'TEXT',
            name: 'full_name',
            label: 'Full Name',
            placeholder: 'Enter full name',
            required: true,
            validation: { minLength: 3 },
            settings: { readonly: false },
          },
          {
            id: 'field_2',
            type: 'SELECT',
            name: 'country',
            label: 'Country',
            options: [
              { id: 'opt_1', label: 'India', value: 'IN' },
              { id: 'opt_2', label: 'USA', value: 'US' },
            ],
          },
        ],
      };

      expect(schemaService.validateSchema(validSchema)).toBe(true);
    });
  });

  describe('FormsService create()', () => {
    const validSchema = {
      fields: [{ id: 'field_1', name: 'name', label: 'Name', type: 'TEXT' }],
    };

    it('should throw ConflictException if slug already exists', async () => {
      mockFormRepository.findBySlug.mockResolvedValue({ id: 'existing-id' });

      await expect(
        service.create({ name: 'Form 1', title: 'Title 1', slug: 'slug-1', schema: validSchema })
      ).rejects.toThrow(ConflictException);
    });

    it('should create form successfully if schema and slug are valid', async () => {
      mockFormRepository.findBySlug.mockResolvedValue(null);
      mockFormRepository.create.mockResolvedValue({
        id: 'new-id',
        name: 'Form 1',
        title: 'Title 1',
        slug: 'slug-1',
        version: 1,
      });

      const res = await service.create({ name: 'Form 1', title: 'Title 1', slug: 'slug-1', schema: validSchema });
      expect(res.id).toBe('new-id');
    });
  });

  describe('FormsService update()', () => {
    const validSchema = {
      fields: [{ id: 'field_1', name: 'name', label: 'Name', type: 'TEXT' }],
    };

    it('should throw ConflictException on version mismatch', async () => {
      mockFormRepository.findById.mockResolvedValue({ id: 'form-1', version: 1 });

      await expect(
        service.update('form-1', { title: 'Updated' }, 2)
      ).rejects.toThrow(ConflictException);
    });

    it('should throw ConflictException if updated slug belongs to another form', async () => {
      mockFormRepository.findById.mockResolvedValue({ id: 'form-1', version: 1 });
      mockFormRepository.findBySlug.mockResolvedValue({ id: 'form-2', slug: 'slug-2' });

      await expect(
        service.update('form-1', { slug: 'slug-2' }, 1)
      ).rejects.toThrow(ConflictException);
    });

    it('should update form successfully if valid', async () => {
      mockFormRepository.findById.mockResolvedValue({ id: 'form-1', version: 1 });
      mockFormRepository.findBySlug.mockResolvedValue(null);
      mockFormRepository.update.mockResolvedValue({ id: 'form-1', title: 'Updated', version: 2 });

      const res = await service.update('form-1', { title: 'Updated', schema: validSchema }, 1);
      expect(res.title).toBe('Updated');
    });
  });
});
