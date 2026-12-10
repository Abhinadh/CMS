import { BadRequestException, Body, Controller, Post, UseGuards } from '@nestjs/common';
import { IsEmail, IsOptional, IsString, MaxLength } from 'class-validator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { sendEmail } from '../../mailer';

class SendMailDto {
  @IsEmail()
  to!: string;

  @IsString()
  @MaxLength(200)
  subject!: string;

  @IsString()
  @MaxLength(100_000)
  html!: string;

  @IsOptional()
  @IsString()
  @MaxLength(2_000)
  cc?: string;
}

@Controller('api/mail')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class MailController {
  @Post('send')
  @RequirePermissions('mail.send')
  async send(@Body() body: SendMailDto) {
    const { to, subject, html, cc } = body;

    if (!to || !subject || !html) {
      throw new BadRequestException('to, subject and html are required');
    }

    try {
      const info = await sendEmail({ to, subject, html, cc });

      return {
        data: { messageId: info?.messageId },
        message: 'Email sent successfully',
      };
    } catch (error: any) {
      console.error('SMTP Error in MailController:', error);
      throw new BadRequestException('Email delivery failed. Check the server mail configuration.');
    }
  }
}
