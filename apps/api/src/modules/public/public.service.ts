import { Injectable, NotFoundException } from '@nestjs/common';
import { PostCategory, PostStatus, PostVisibility, RoleName, UserStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class PublicService {
  constructor(private readonly prisma: PrismaService) {}

  async getSchoolProfile() {
    const [profile, activeYear, totalTeachers, totalStudents, totalClasses] = await Promise.all([
      this.prisma.schoolProfile.findFirst(),
      this.prisma.academicYear.findFirst({ where: { isActive: true } }),
      this.prisma.user.count({
        where: { isPublicTeacher: true, status: UserStatus.ACTIVE },
      }),
      this.prisma.userRole.count({
        where: { roleName: RoleName.MURID },
      }),
      this.prisma.class.count({
        where: { academicYear: { isActive: true } },
      }),
    ]);

    return {
      profile,
      stats: {
        totalTeachers,
        totalStudents,
        totalClasses,
        activeAcademicYear: activeYear ? `${activeYear.year} (${activeYear.semester})` : null,
      },
    };
  }

  async getPublicTeachers(query?: string) {
    const trimmed = query?.trim();
    return this.prisma.user.findMany({
      where: {
        isPublicTeacher: true,
        status: UserStatus.ACTIVE,
        ...(trimmed
          ? {
              OR: [
                { name: { contains: trimmed, mode: 'insensitive' } },
                { publicTitle: { contains: trimmed, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      select: {
        id: true,
        name: true,
        nisnNip: true,
        publicTitle: true,
        publicBio: true,
      },
      orderBy: { name: 'asc' },
    });
  }

  async getPublicPosts(category?: PostCategory, page = 1, limit = 10) {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(50, Math.max(1, limit));
    const where = {
      visibility: PostVisibility.PUBLIC,
      status: PostStatus.PUBLISHED,
      ...(category ? { category } : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.webPost.findMany({
        where,
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          category: true,
          publishedAt: true,
          author: { select: { name: true } },
        },
        orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
        skip: (safePage - 1) * safeLimit,
        take: safeLimit,
      }),
      this.prisma.webPost.count({ where }),
    ]);

    return {
      items,
      meta: {
        page: safePage,
        limit: safeLimit,
        total,
      },
    };
  }

  async getPublicPostBySlug(slug: string) {
    const post = await this.prisma.webPost.findFirst({
      where: {
        slug,
        visibility: PostVisibility.PUBLIC,
        status: PostStatus.PUBLISHED,
      },
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        content: true,
        category: true,
        publishedAt: true,
        author: { select: { name: true } },
      },
    });

    if (!post) {
      throw new NotFoundException('Artikel tidak ditemukan');
    }

    return post;
  }
}
