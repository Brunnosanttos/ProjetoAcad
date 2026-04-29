import { Controller, Post, Body, HttpCode, HttpStatus, Get, UseGuards, Request, Query } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @HttpCode(HttpStatus.OK)
  @Post('login')
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Get('validate-token')
  validateToken(@Query('token') token: string) {
    return this.authService.validateActivationToken(token);
  }

  @Post('activate')
  activate(@Body() data: any) {
    return this.authService.activateAccount(data);
  }

  @Post('forgot-password')
  forgotPassword(@Body('email') email: string, @Body('isMobile') isMobile: boolean) {
    return this.authService.forgotPassword(email, isMobile);
  }

  @Post('reset-password')
  resetPassword(@Body() data: any) {
    return this.authService.resetPassword(data);
  }

  @Post('accept-invite')
  acceptInvite(@Body() data: any) {
    return this.authService.acceptInvite(data);
  }

  @Post('send-invite-code')
  sendInviteCode(@Body('token') token: string, @Body('email') email: string) {
    return this.authService.sendInviteCode(token, email);
  }

  @Post('verify-email')
  verifyEmail(@Body() data: any) {
    return this.authService.verifyEmailCode(data);
  }

  @Post('resend-code')
  resendCode(@Body('email') email: string) {
    return this.authService.resendVerificationCode(email);
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  getProfile(@Request() req: any) {
    return req.user;
  }
}
