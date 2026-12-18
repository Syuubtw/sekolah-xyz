import {
  PrismaClient,
  RoleName,
  ScopeType,
  Semester,
  PostCategory,
  PostStatus,
  PostVisibility,
} from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Password123!', 10);

  await prisma.schoolProfile.upsert({
    where: { npsn: '20100123' },
    update: {},
    create: {
      name: 'SMA Negeri XYZ',
      npsn: '20100123',
      accreditation: 'A (Unggul)',
      address: 'Jl. Pendidikan No. 45, Jakarta Selatan',
      phone: '(021) 555-0145',
      email: 'info@sekolahxyz.sch.id',
      vision:
        'Mewujudkan lulusan yang berintegritas, unggul dalam sains dan teknologi, serta siap berkontribusi bagi masyarakat.',
      mission:
        'Menyelenggarakan pembelajaran berbasis proyek dan evaluasi terukur, membangun budaya disiplin dan transparansi, serta mengintegrasikan teknologi dalam tata kelola akademik.',
    },
  });

  const academicYear = await prisma.academicYear.upsert({
    where: {
      year_semester: {
        year: '2025/2026',
        semester: Semester.GANJIL,
      },
    },
    update: { isActive: true },
    create: {
      year: '2025/2026',
      semester: Semester.GANJIL,
      isActive: true,
      startDate: new Date('2025-07-14T00:00:00.000Z'),
      endDate: new Date('2025-12-19T23:59:59.000Z'),
    },
  });

  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@sekolahxyz.sch.id' },
    update: {},
    create: {
      name: 'Budi Santoso',
      email: 'admin@sekolahxyz.sch.id',
      passwordHash,
      nisnNip: '198001012005011001',
      roles: {
        create: {
          roleName: RoleName.SUPER_ADMIN,
          scopeType: ScopeType.GLOBAL,
        },
      },
    },
  });

  const waliKelas = await prisma.user.upsert({
    where: { email: 'ratna.guru@sekolahxyz.sch.id' },
    update: {},
    create: {
      name: 'Ratna Sari Dewi, S.Pd.',
      email: 'ratna.guru@sekolahxyz.sch.id',
      passwordHash,
      nisnNip: '198705122012012003',
      isPublicTeacher: true,
      publicTitle: 'Guru Matematika & Wali Kelas X-IPA-1',
      publicBio: 'Mengajar Matematika Wajib kelas X dengan fokus pemecahan masalah.',
    },
  });

  const guruMapel = await prisma.user.upsert({
    where: { email: 'hendra.fisika@sekolahxyz.sch.id' },
    update: {},
    create: {
      name: 'Hendra Wijaya, M.Si.',
      email: 'hendra.fisika@sekolahxyz.sch.id',
      passwordHash,
      nisnNip: '198503202010011007',
      isPublicTeacher: true,
      publicTitle: 'Guru Fisika',
      publicBio: 'Pembina olimpiade sains dan pengampu Fisika kelas X dan XI.',
    },
  });

  const kelasX1 = await prisma.class.upsert({
    where: {
      academicYearId_name: {
        academicYearId: academicYear.id,
        name: 'X-IPA-1',
      },
    },
    update: { homeroomTeacherId: waliKelas.id },
    create: {
      academicYearId: academicYear.id,
      homeroomTeacherId: waliKelas.id,
      name: 'X-IPA-1',
      gradeLevel: 10,
    },
  });

  const matSubject = await prisma.subject.upsert({
    where: { code: 'MAT-10' },
    update: {},
    create: { code: 'MAT-10', name: 'Matematika', gradeLevel: 10 },
  });

  const fisSubject = await prisma.subject.upsert({
    where: { code: 'FIS-10' },
    update: {},
    create: { code: 'FIS-10', name: 'Fisika', gradeLevel: 10 },
  });

  // Scoped roles for Wali Kelas & Guru Mapel
  await prisma.userRole.upsert({
    where: {
      userId_roleName_scopeType_scopeId: {
        userId: waliKelas.id,
        roleName: RoleName.WALI_KELAS,
        scopeType: ScopeType.CLASS,
        scopeId: kelasX1.id,
      },
    },
    update: {},
    create: {
      userId: waliKelas.id,
      roleName: RoleName.WALI_KELAS,
      scopeType: ScopeType.CLASS,
      scopeId: kelasX1.id,
    },
  });

  await prisma.userRole.upsert({
    where: {
      userId_roleName_scopeType_scopeId: {
        userId: guruMapel.id,
        roleName: RoleName.GURU_MAPEL,
        scopeType: ScopeType.SUBJECT,
        scopeId: fisSubject.id,
      },
    },
    update: {},
    create: {
      userId: guruMapel.id,
      roleName: RoleName.GURU_MAPEL,
      scopeType: ScopeType.SUBJECT,
      scopeId: fisSubject.id,
    },
  });

  const bendaharaKelas = await prisma.user.upsert({
    where: { email: 'siti.murid@sekolahxyz.sch.id' },
    update: {},
    create: {
      name: 'Siti Aminah',
      email: 'siti.murid@sekolahxyz.sch.id',
      passwordHash,
      nisnNip: '0098765432',
    },
  });

  await prisma.userRole.upsert({
    where: {
      userId_roleName_scopeType_scopeId: {
        userId: bendaharaKelas.id,
        roleName: RoleName.MURID,
        scopeType: ScopeType.CLASS,
        scopeId: kelasX1.id,
      },
    },
    update: {},
    create: {
      userId: bendaharaKelas.id,
      roleName: RoleName.MURID,
      scopeType: ScopeType.CLASS,
      scopeId: kelasX1.id,
    },
  });

  await prisma.userRole.upsert({
    where: {
      userId_roleName_scopeType_scopeId: {
        userId: bendaharaKelas.id,
        roleName: RoleName.BENDAHARA_KELAS,
        scopeType: ScopeType.CLASS,
        scopeId: kelasX1.id,
      },
    },
    update: {},
    create: {
      userId: bendaharaKelas.id,
      roleName: RoleName.BENDAHARA_KELAS,
      scopeType: ScopeType.CLASS,
      scopeId: kelasX1.id,
    },
  });

  const murid = await prisma.user.upsert({
    where: { email: 'andi.murid@sekolahxyz.sch.id' },
    update: {},
    create: {
      name: 'Andi Pratama',
      email: 'andi.murid@sekolahxyz.sch.id',
      passwordHash,
      nisnNip: '0098765433',
    },
  });

  await prisma.userRole.upsert({
    where: {
      userId_roleName_scopeType_scopeId: {
        userId: murid.id,
        roleName: RoleName.MURID,
        scopeType: ScopeType.CLASS,
        scopeId: kelasX1.id,
      },
    },
    update: {},
    create: {
      userId: murid.id,
      roleName: RoleName.MURID,
      scopeType: ScopeType.CLASS,
      scopeId: kelasX1.id,
    },
  });

  for (const studentId of [bendaharaKelas.id, murid.id]) {
    await prisma.enrollment.upsert({
      where: {
        studentId_academicYearId: {
          studentId,
          academicYearId: academicYear.id,
        },
      },
      update: { classId: kelasX1.id },
      create: {
        studentId,
        classId: kelasX1.id,
        academicYearId: academicYear.id,
      },
    });
  }

  await prisma.schedule.createMany({
    data: [
      {
        classId: kelasX1.id,
        subjectId: matSubject.id,
        teacherId: waliKelas.id,
        dayOfWeek: 1,
        startTime: '07:30',
        endTime: '09:00',
        room: 'Ruang 101',
      },
      {
        classId: kelasX1.id,
        subjectId: fisSubject.id,
        teacherId: guruMapel.id,
        dayOfWeek: 1,
        startTime: '09:15',
        endTime: '10:45',
        room: 'Lab Fisika',
      },
    ],
    skipDuplicates: true,
  });

  await prisma.webPost.upsert({
    where: { slug: 'pembukaan-tahun-ajaran-2025-2026' },
    update: {},
    create: {
      authorId: superAdmin.id,
      title: 'Pembukaan Tahun Ajaran Baru 2025/2026 Semester Ganjil',
      slug: 'pembukaan-tahun-ajaran-2025-2026',
      excerpt:
        'Kegiatan belajar mengajar semester ganjil dimulai serentak pada 14 Juli 2025 dengan sistem presensi dan LMS terpadu.',
      content:
        'Seluruh siswa kelas X, XI, dan XII diharapkan hadir tepat waktu pukul 07.00 WIB untuk mengikuti apel pembukaan semester ganjil tahun ajaran 2025/2026. Jadwal mata pelajaran dapat diakses melalui portal LMS masing-masing.',
      category: PostCategory.PENGUMUMAN,
      visibility: PostVisibility.PUBLIC,
      status: PostStatus.PUBLISHED,
      publishedAt: new Date('2025-07-10T08:00:00.000Z'),
    },
  });

  await prisma.webPost.upsert({
    where: { slug: 'tim-fisika-raih-medali-osn-kota' },
    update: {},
    create: {
      authorId: superAdmin.id,
      title: 'Tim Olimpiade Fisika Meraih Medali Perak OSN Tingkat Kota',
      slug: 'tim-fisika-raih-medali-osn-kota',
      excerpt:
        'Perwakilan kelas X-IPA-1 berhasil meraih medali perak pada seleksi Olimpiade Sains Nasional bidang Fisika tingkat kota.',
      content:
        'Di bawah bimbingan Bapak Hendra Wijaya, M.Si., siswa SMA Negeri XYZ menuntaskan babak teori dan eksperimen dengan hasil memuaskan dan melaju ke tingkat provinsi.',
      category: PostCategory.PRESTASI,
      visibility: PostVisibility.PUBLIC,
      status: PostStatus.PUBLISHED,
      publishedAt: new Date('2025-08-18T09:30:00.000Z'),
    },
  });

  await prisma.webPost.upsert({
    where: { slug: 'sosialisasi-transparansi-kas-kelas-digital' },
    update: {},
    create: {
      authorId: superAdmin.id,
      title: 'Sosialisasi Pencatatan Kas Kelas Digital Bersama Wali Kelas',
      slug: 'sosialisasi-transparansi-kas-kelas-digital',
      excerpt:
        'Bendahara kelas kini mencatat iuran dan pengeluaran beserta bukti nota secara terbuka melalui portal LMS.',
      content:
        'Setiap pengeluaran kas kelas di atas Rp 100.000 memerlukan persetujuan Wali Kelas sebelum saldo berkurang. Seluruh murid di kelas dapat memantau mutasi kas secara langsung.',
      category: PostCategory.BERITA,
      visibility: PostVisibility.PUBLIC,
      status: PostStatus.PUBLISHED,
      publishedAt: new Date('2025-09-02T10:00:00.000Z'),
    },
  });

  console.log('Seed completed:', {
    academicYear: `${academicYear.year} ${academicYear.semester}`,
    class: kelasX1.name,
  });
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
