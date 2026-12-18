import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { PostCategory } from '@prisma/client';
import { CreatePpdbDto } from '../ppdb/dto/ppdb.dto';
import { PpdbService } from '../ppdb/ppdb.service';
import { PublicService } from './public.service';

@Controller('public')
export class PublicController {
  constructor(
    private readonly publicService: PublicService,
    private readonly ppdbService: PpdbService,
  ) {}

  @Get('school-profile')
  async getSchoolProfile() {
    const data = await this.publicService.getSchoolProfile();
    return {
      success: true,
      message: 'Profil sekolah berhasil diambil',
      data,
    };
  }

  @Get('teachers')
  async getTeachers(@Query('q') q?: string) {
    const data = await this.publicService.getPublicTeachers(q);
    return {
      success: true,
      message: 'Direktori guru berhasil diambil',
      data,
    };
  }

  @Get('posts')
  async getPosts(
    @Query('category') category?: PostCategory,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const validCategory =
      category && Object.values(PostCategory).includes(category) ? category : undefined;
    const { items, meta } = await this.publicService.getPublicPosts(
      validCategory,
      page ? Number(page) : 1,
      limit ? Number(limit) : 10,
    );
    return {
      success: true,
      message: 'Daftar berita berhasil diambil',
      data: items,
      meta,
    };
  }

  @Get('posts/:slug')
  async getPostBySlug(@Param('slug') slug: string) {
    const data = await this.publicService.getPublicPostBySlug(slug);
    return {
      success: true,
      message: 'Detail berita berhasil diambil',
      data,
    };
  }

  @Post('ppdb')
  async submitPpdb(@Body() dto: CreatePpdbDto) {
    const data = await this.ppdbService.submitRegistration(dto);
    return {
      success: true,
      message: 'Pendaftaran PPDB berhasil dikirim',
      data,
    };
  }
}
