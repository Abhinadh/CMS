import { Controller, Get, Post, Body, UseGuards, UseInterceptors } from '@nestjs/common';
import { PreferencesService } from './preferences.service';
import { ResponseService } from '../../shared/response.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuditInterceptor } from '../../common/interceptors/audit.interceptor';
import { AuditAction } from '../../common/decorators/audit-action.decorator';

@Controller('api/preferences')
@UseGuards(JwtAuthGuard)
@UseInterceptors(AuditInterceptor)
export class PreferencesController {
  constructor(
    private readonly preferencesService: PreferencesService,
    private readonly responseService: ResponseService,
  ) {}

  @Get()
  async getMyPreferences(@CurrentUser('id') userId: string) {
    const prefs = await this.preferencesService.findByUserId(userId);
    return this.responseService.success(prefs, 'User preferences retrieved successfully');
  }

  @Post()
  @AuditAction('SAVE_USER_PREFERENCE')
  async savePreference(
    @Body() body: { key: string; value: string },
    @CurrentUser('id') userId: string,
  ) {
    const pref = await this.preferencesService.savePreference(userId, body.key, body.value, userId);
    return this.responseService.success(pref, 'Preference saved successfully');
  }
}
