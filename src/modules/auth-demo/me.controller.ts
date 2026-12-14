import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CurrentUser,
  LibAuthGuard,
  type AuthenticatedUser,
} from '@rikkriuk/libs-auth';

@ApiTags('Identity')
@ApiBearerAuth()
@UseGuards(LibAuthGuard)
@Controller('v1/me')
export class MeController {
  @Get()
  @ApiOperation({
    summary: 'Inspect authenticated user claims from @rikkriuk/libs-auth',
  })
  getCurrentUser(@CurrentUser() user: AuthenticatedUser) {
    return {
      service: 'api-portofolio',
      user,
    };
  }
}
