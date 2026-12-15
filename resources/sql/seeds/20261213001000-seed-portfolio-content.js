'use strict';

const crypto = require('node:crypto');

const uuid = (seed) => {
  const hash = crypto.createHash('md5').update(seed).digest('hex');
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-4${hash.slice(13, 16)}-8${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
};

module.exports = {
  async up(queryInterface) {
    const now = new Date();

    await queryInterface.bulkInsert('portfolio_site_profiles', [
      {
        id: 'default',
        general: JSON.stringify({
          brandName: 'RIKKRIUK.DEV',
          versionBadge: 'v2.0',
          signatureTag: 'RIKI.TSX',
          fullName: 'RIKI RIDWAN',
          email: 'rikiridwan949@gmail.com',
          phone: '+6285795392188',
          profilePhotoUrl:
            'https://media.licdn.com/dms/image/v2/D5603AQHR6Ax95c7BKA/profile-displayphoto-shrink_800_800/profile-displayphoto-shrink_800_800/0/1714567570121?e=1798675200&v=beta&t=MV4m_EogAmdFo9EXImhpC9W-CpJcleMcky1-XORWVkw',
        }),
        pdfUrl:
          'https://docs.google.com/document/d/1nKpGcu3sPUYM49L_3wNS47XOlJUbspubtGHnKuUk8gU/edit?usp=sharing',
        hero: JSON.stringify({
          id: {
            helloBadge: 'HALO DUNIA!',
            locationBadge: 'CIANJUR, INDONESIA',
            greetingPrefix: 'Halo,',
            greetingIam: 'Saya',
            roles: [
              'Riki Ridwan',
              'Frontend Developer',
              'Backend Developer',
              'Fullstack Developer',
            ],
            bioStart: 'Fullstack Software Developer dengan',
            bioExperience: 'pengalaman ~2 tahun',
            bioMiddle: 'membangun',
            bioApps: '10+ aplikasi web & shared library',
            bioEnd: 'menggunakan React, Remix SSR, NestJS, Tailwind, dan PostgreSQL.',
            viewResume: 'LIHAT RESUME',
            hireMe: 'REKRUT SAYA!',
            availableShort: 'TERSEDIA',
            availableLong: 'TERSEDIA UNTUK KERJA',
          },
          en: {
            helloBadge: 'HELLO WORLD!',
            locationBadge: 'CIANJUR, INDONESIA',
            greetingPrefix: 'Hallo,',
            greetingIam: 'I am',
            roles: [
              'Riki Ridwan',
              'Frontend Developer',
              'Backend Developer',
              'Fullstack Developer',
            ],
            bioStart: 'Fullstack Software Developer with',
            bioExperience: '~2 years experience',
            bioMiddle: 'shipping',
            bioApps: '10+ web apps & shared libraries',
            bioEnd: 'using React, Remix SSR, NestJS, Tailwind, and PostgreSQL.',
            viewResume: 'VIEW RESUME',
            hireMe: 'HIRE ME!',
            availableShort: 'AVAILABLE',
            availableLong: 'AVAILABLE FOR WORK',
          },
        }),
        resume: JSON.stringify({
          id: {
            badge: 'RESUME // RINGKASAN CV',
            location: 'Cianjur, Jawa Barat',
            summary:
              'Fullstack Developer dengan pengalaman ~2 tahun mengembangkan lebih dari 10 aplikasi web, mulai dari shared library hingga platform skala enterprise menggunakan Tailwind, React, Remix, NestJS, dan PostgreSQL.',
            experienceHeading: 'PENGALAMAN',
            companyName: 'PT. VANZ INOVATIF TEKNOLOGI',
            roleFulltime: 'Software Dev Penuh Waktu (Feb 2026 – Sekarang)',
            roleIntern: 'Magang Full Stack Dev (Feb 2025 – Feb 2026)',
            highlightHeading: 'PROYEK UNGGULAN',
            highlightTitle: 'HONDA ORICO (WEB APP & CMS)',
            highlightDesc:
              'Remix SSR + React CMS + NestJS API • Pencarian Kompleks • < 1 detik untuk 400 user JMeter',
            contactCta: 'HUBUNGI SAYA →',
          },
          en: {
            badge: 'RESUME // CV SUMMARY',
            location: 'Cianjur, West Java',
            summary:
              'Fullstack Developer with ~2 years of experience developing over 10 web applications, ranging from shared libraries to enterprise-scale platforms using Tailwind, React, Remix, NestJS, and PostgreSQL.',
            experienceHeading: 'EXPERIENCE',
            companyName: 'PT. VANZ INOVATIF TEKNOLOGI',
            roleFulltime: 'Fulltime Software Dev (Feb 2026 – Present)',
            roleIntern: 'Intern Full Stack Dev (Feb 2025 – Feb 2026)',
            highlightHeading: 'HIGHLIGHT PROJECT',
            highlightTitle: 'HONDA ORICO (WEB APP & CMS)',
            highlightDesc:
              'Remix SSR + React CMS + NestJS API • Complex Search • < 1s under 400 JMeter users',
            contactCta: 'CONTACT ME →',
          },
        }),
        languages: JSON.stringify([
          {
            labelId: 'INDONESIA (PENUTUR ASLI)',
            labelEn: 'INDONESIAN (NATIVE)',
            variant: 'mint',
          },
          {
            labelId: 'INGGRIS (MENENGAH / B1)',
            labelEn: 'ENGLISH (INTERMEDIATE / B1)',
            variant: 'neutral',
          },
        ]),
        socials: JSON.stringify([
          { label: 'Email', iconKey: 'Mail', url: 'mailto:rikiridwan949@gmail.com' },
          { label: 'WhatsApp', iconKey: 'Phone', url: 'https://wa.me/6285795392188' },
          { label: 'LinkedIn', iconKey: 'LinkedIn', url: 'https://www.linkedin.com/in/riki-ridwan-9779ba306' },
          { label: 'GitHub', iconKey: 'GitHub', url: 'https://github.com' },
        ]),
        sections: JSON.stringify({
          id: {
            stackEyebrow: '01 // KEMAMPUAN',
            stackTitle: 'KEAHLIAN & STACK',
            stackSubtitle: 'TEKNOLOGI & KOLABORASI TIM',
            stackTechHeading: 'TECH STACK',
            stackSoftHeading: 'SOFT SKILL & BAHASA',
            stackLanguagesHeading: 'BAHASA',
            projectsEyebrow: '02 // KARYA TERKIRIM',
            projectsTitle: 'PROYEK SAYA',
            workEyebrow: '03 // RIWAYAT KARIER',
            workTitle: 'PENGALAMAN KERJA',
            workSubtitle: 'SISTEM PRODUKSI SKALA NYATA',
            eduEyebrow: 'AKADEMIK',
            eduTitle: 'PENDIDIKAN',
            bootcampEyebrow: 'INTENSIF',
            bootcampTitle: 'BOOTCAMP',
            eduClickHint: 'KLIK UNTUK DETAIL',
            certEyebrow: '04 // KREDENSIAL TERVERIFIKASI',
            certTitle: 'SERTIFIKAT',
            certSubtitle: 'KLIK SERTIFIKAT MANA SAJA UNTUK PRATINJAU ATAU BUKA TAUTAN',
            contactEyebrow: '04 // HUBUNGI SAYA',
            contactHeading1: 'MARI',
            contactHeading2: 'BANGUN',
            contactHeading3: 'SESUATU',
            contactDescBefore: 'Siap membangun proyek baru? Hubungi saya di',
            contactDescAfter: 'atau kirim brief proyekmu langsung lewat formulir ini.',
            footerRoleLine: 'CIANJUR, JAWA BARAT • FULLSTACK SOFTWARE DEVELOPER',
            footerCopyright: '© 2026 RIKI RIDWAN. DIBANGUN DENGAN GAYA NEO-BRUTALISM.',
          },
          en: {
            stackEyebrow: '01 // CAPABILITIES',
            stackTitle: 'SKILLS & STACK',
            stackSubtitle: 'TECHNICAL ARSENAL & COLLABORATION',
            stackTechHeading: 'TECHNICAL STACK',
            stackSoftHeading: 'SOFT SKILLS & LANGUAGES',
            stackLanguagesHeading: 'LANGUAGES',
            projectsEyebrow: '02 // SHIPPED WORK',
            projectsTitle: 'MY PROJECTS',
            workEyebrow: '03 // CAREER LOG',
            workTitle: 'WORK EXPERIENCE',
            workSubtitle: 'REAL-WORLD PRODUCTION SYSTEMS',
            eduEyebrow: 'ACADEMIC',
            eduTitle: 'EDUCATION',
            bootcampEyebrow: 'INTENSIVE',
            bootcampTitle: 'BOOTCAMPS',
            eduClickHint: 'CLICK FOR DETAILS',
            certEyebrow: '04 // VERIFIED CREDENTIALS',
            certTitle: 'CERTIFICATES',
            certSubtitle: 'CLICK ANY CERTIFICATE TO PREVIEW OR OPEN LINK',
            contactEyebrow: '04 // GET IN TOUCH',
            contactHeading1: "LET'S",
            contactHeading2: 'BUILD',
            contactHeading3: 'SOMETHING',
            contactDescBefore: 'Ready to break the grid? Reach me at',
            contactDescAfter: 'or send your project brief directly in this form.',
            footerRoleLine: 'CIANJUR, WEST JAVA • FULLSTACK SOFTWARE DEVELOPER',
            footerCopyright: '© 2026 RIKI RIDWAN. BUILT WITH RAW NERVE & NEO-BRUTALISM.',
          },
        }),
        createdAt: now,
        updatedAt: now,
      },
    ]);

    const techSkills = [
      { name: 'HTML5', iconUrl: 'https://cacdefbxbeaqsftmsett.supabase.co/storage/v1/object/public/rikkriuk.store/portfolio/skills/238f2f38-d6b5-4b1c-bf34-12f29a6785e2.svg' },
      { name: 'CSS3', iconUrl: 'https://cacdefbxbeaqsftmsett.supabase.co/storage/v1/object/public/rikkriuk.store/portfolio/skills/99948268-7977-4955-bf8c-52d2af2f6b96.svg' },
      { name: 'TAILWIND', iconUrl: 'https://cacdefbxbeaqsftmsett.supabase.co/storage/v1/object/public/rikkriuk.store/portfolio/skills/129f2d96-f88d-426f-ad99-259410c6dfd7.svg' },
      { name: 'BOOTSTRAP', iconUrl: 'https://cacdefbxbeaqsftmsett.supabase.co/storage/v1/object/public/rikkriuk.store/portfolio/skills/39a95176-eb8f-4cb2-8bd9-bbba5bf03035.svg' },
      { name: 'JAVASCRIPT', iconUrl: 'https://cacdefbxbeaqsftmsett.supabase.co/storage/v1/object/public/rikkriuk.store/portfolio/skills/13fcae8a-1d6b-4bd8-8dc8-0066141d8510.svg' },
      { name: 'TYPESCRIPT', iconUrl: 'https://cacdefbxbeaqsftmsett.supabase.co/storage/v1/object/public/rikkriuk.store/portfolio/skills/31df0c67-14b1-4083-8aa2-1ff722592ce9.svg' },
      { name: 'REACT.JS', iconUrl: 'https://cacdefbxbeaqsftmsett.supabase.co/storage/v1/object/public/rikkriuk.store/portfolio/skills/51a3272e-10f9-4901-857a-fd8ec771a8be.svg' },
      { name: 'REDUX', iconUrl: 'https://cacdefbxbeaqsftmsett.supabase.co/storage/v1/object/public/rikkriuk.store/portfolio/skills/3948c240-efb2-463b-b7c1-e459b81df049.svg' },
      { name: 'REMIX.JS', iconUrl: 'https://cacdefbxbeaqsftmsett.supabase.co/storage/v1/object/public/rikkriuk.store/portfolio/skills/381b2f67-816e-4118-9b3d-d75343077f1c.svg' },
      { name: 'NEXT.JS', iconUrl: 'https://cacdefbxbeaqsftmsett.supabase.co/storage/v1/object/public/rikkriuk.store/portfolio/skills/9365e9ab-0a76-43be-b829-5b967feb4c80.svg' },
      { name: 'NODE.JS', iconUrl: 'https://cacdefbxbeaqsftmsett.supabase.co/storage/v1/object/public/rikkriuk.store/portfolio/skills/2bcaf6db-370b-4688-bd7e-7f87c5fdcb8b.svg' },
      { name: 'NESTJS', iconUrl: 'https://cacdefbxbeaqsftmsett.supabase.co/storage/v1/object/public/rikkriuk.store/portfolio/skills/715da00a-624c-4ee0-baa1-0b3f6261a457.svg' },
      { name: 'POSTGRESQL', iconUrl: 'https://cacdefbxbeaqsftmsett.supabase.co/storage/v1/object/public/rikkriuk.store/portfolio/skills/b2a87496-1988-419e-9e63-9703650af6e9.svg' },
      { name: 'SEQUELIZE', iconUrl: 'https://cacdefbxbeaqsftmsett.supabase.co/storage/v1/object/public/rikkriuk.store/portfolio/skills/7685933b-334f-4964-ad91-c2f18f106d51.svg' },
      { name: 'REDIS', iconUrl: 'https://cacdefbxbeaqsftmsett.supabase.co/storage/v1/object/public/rikkriuk.store/portfolio/skills/970d36fd-26de-4d5e-85d0-af57b8430136.svg' },
      { name: 'ANT DESIGN', iconUrl: 'https://cacdefbxbeaqsftmsett.supabase.co/storage/v1/object/public/rikkriuk.store/portfolio/skills/63feac67-23e2-4312-b1aa-d207dba692c3.svg' },
    ].map((t, idx) => ({
      id: uuid(`tech-${t.name}`),
      kind: 'TECH',
      name: t.name,
      iconUrl: t.iconUrl,
      iconKey: null,
      accentBg: null,
      showInMarquee: true,
      showInArena: true,
      sortOrder: idx + 1,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    }));

    const softSkills = [
      {
        name: 'collaboration',
        iconKey: 'Users',
        accentBg: 'bg-[#FFE066]',
        titleId: 'Kolaborasi Lintas Tim',
        descriptionId:
          'Berpengalaman bekerja erat bersama UI/UX Designer, Project & Product Manager, dan QA untuk meninjau desain, mengevaluasi progres, dan merilis fitur teruji.',
        titleEn: 'Cross-Team Collaboration',
        descriptionEn:
          'Experienced working closely with UI/UX Designers, Project & Product Managers, and QA to review designs, evaluate progress, and ship tested features.',
      },
      {
        name: 'ownership',
        iconKey: 'MessageSquareCode',
        accentBg: 'bg-[#B2F2BB]',
        titleId: 'Riset Fitur & Kepemilikan Penuh',
        descriptionId:
          'Meneliti kebutuhan fitur produk yang unik dan mengimplementasikannya secara menyeluruh mulai dari slicing UI/UX hingga logika bisnis dan integrasi database.',
        titleEn: 'Feature R&D & Ownership',
        descriptionEn:
          'Researching unique product features and implementing them end-to-end from UI/UX slicing to business logic and database integration.',
      },
      {
        name: 'modular',
        iconKey: 'Workflow',
        accentBg: 'bg-[#A5D8FF]',
        titleId: 'Pola Pikir Sistem Modular',
        descriptionId:
          'Merancang komponen reusable dan shared library API di 10+ aplikasi agar kode tetap rapi, konsisten, dan mudah dirawat.',
        titleEn: 'Modular System Thinking',
        descriptionEn:
          'Designing reusable component and API shared libraries across 10+ applications to keep codebases clean and consistent.',
      },
      {
        name: 'security',
        iconKey: 'ShieldCheck',
        accentBg: 'bg-[#E9D8FD]',
        titleId: 'Fokus Performa & Keamanan',
        descriptionId:
          'Menerapkan SEO, praktik keamanan frontend terbaik, strategi caching, serta uji beban JMeter demi kecepatan produksi yang andal.',
        titleEn: 'Performance & Security Focus',
        descriptionEn:
          'Applying SEO, frontend security best practices, caching strategies, and JMeter load testing for reliable production speed.',
      },
    ].map((s, idx) => ({
      id: uuid(`soft-${s.name}`),
      kind: 'SOFT',
      name: s.name,
      iconUrl: null,
      iconKey: s.iconKey,
      accentBg: s.accentBg,
      showInMarquee: false,
      showInArena: false,
      titleId: s.titleId,
      descriptionId: s.descriptionId,
      titleEn: s.titleEn,
      descriptionEn: s.descriptionEn,
      sortOrder: idx + 1,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    }));

    await queryInterface.bulkInsert('portfolio_skills', [...techSkills, ...softSkills]);

    await queryInterface.bulkInsert('portfolio_projects', [
      {
        id: uuid('project-honda-orico'),
        slug: 'honda-orico',
        category: 'fullstack',
        year: '2025–2026',
        bgColor: 'bg-[#FFE066]',
        rotate: 'md:-rotate-1',
        colSpan: 'md:col-span-7',
        artStyle: 'honda-orico',
        stack: JSON.stringify(['Remix (SSR)', 'NestJS', 'React CMS', 'Tailwind', 'Ant Design', 'Redis', 'Cloudflare']),
        titleId: 'HONDA ORICO — MARKETPLACE MOBIL',
        badgeLabelId: 'FULLSTACK • ENTERPRISE',
        descriptionId:
          'Platform marketplace mobil bekas skala enterprise yang dibangun dari nol: storefront publik Remix SSR, React CMS, dan API NestJS dengan pencarian multi-filter kompleks & respons < 1 detik untuk 400 user bersamaan.',
        highlightsId: JSON.stringify([
          'Pencarian kompleks: multi-kategori, multi-select filter, filter rentang (tahun, harga) & URL ramah SEO',
          'Optimasi frontend & backend: aset WebP, caching Cloudflare, indexing DB, dan caching Redis',
          'Diuji beban dengan Apache JMeter (~400 user aktif bersamaan) dengan waktu respons rata-rata < 1 detik',
        ]),
        titleEn: 'HONDA ORICO — CAR MARKETPLACE',
        badgeLabelEn: 'FULLSTACK • ENTERPRISE',
        descriptionEn:
          'Enterprise used-car marketplace platform built from scratch: public Remix SSR storefront, React CMS, and NestJS APIs with complex multi-filter search & <1s response time under 400 concurrent users.',
        highlightsEn: JSON.stringify([
          'Complex search: multi-category, multi-select filters, range filters (year, price) & custom SEO-friendly URLs',
          'Frontend & backend optimization: WebP assets, Cloudflare caching, DB indexing, and Redis caching',
          'Load tested with Apache JMeter (~400 concurrent users) achieving < 1 second average response time',
        ]),
        sortOrder: 1,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: uuid('project-ojire-anyware'),
        slug: 'ojire-anyware',
        category: 'fullstack',
        year: '2025–2026',
        bgColor: 'bg-[#B2F2BB]',
        rotate: 'md:rotate-1',
        colSpan: 'md:col-span-5',
        artStyle: 'ojire-anyware',
        stack: JSON.stringify(['React', 'TypeScript', 'NestJS', 'PostgreSQL', 'Sequelize']),
        titleId: 'OJIRE ANYWARE',
        badgeLabelId: 'FULLSTACK',
        descriptionId:
          'Aplikasi web enterprise skala besar yang dikembangkan di PT. Vanz Inovatif Teknologi, menjembatani implementasi UI/UX dengan logika bisnis backend modular dan query PostgreSQL.',
        highlightsId: JSON.stringify([
          'Implementasi fitur end-to-end berkolaborasi dengan PM, QA, dan desainer UI/UX',
          'Penguatan keamanan frontend dan penerapan praktik terbaik SEO',
          'Optimasi API dan rendering di bawah 1 detik',
        ]),
        titleEn: 'OJIRE ANYWARE',
        badgeLabelEn: 'FULLSTACK',
        descriptionEn:
          'Large-scale enterprise web application developed at PT. Vanz Inovatif Teknologi, bridging UI/UX design implementation with modular backend business logic and PostgreSQL queries.',
        highlightsEn: JSON.stringify([
          'End-to-end feature implementation collaborating with PM, QA, and UI/UX designers',
          'Frontend security hardening and SEO best practices',
          'Sub-1-second API and rendering optimization',
        ]),
        sortOrder: 2,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: uuid('project-mcu-app'),
        slug: 'mcu-app',
        category: 'backend',
        year: '2025–2026',
        bgColor: 'bg-[#A5D8FF]',
        rotate: 'md:rotate-1',
        colSpan: 'md:col-span-5',
        artStyle: 'mcu-app',
        stack: JSON.stringify(['NestJS', 'PostgreSQL', 'Sequelize', 'TypeScript']),
        titleId: 'SISTEM ENTERPRISE MCU',
        badgeLabelId: 'BACKEND & API',
        descriptionId:
          'Modul inti aplikasi enterprise berbasis NestJS, PostgreSQL, dan Sequelize dengan kontrak API ketat, optimasi query, serta batas layanan yang skalabel.',
        highlightsId: JSON.stringify([
          'Penyetelan query database dan indexing untuk pencarian transaksi cepat',
          'Layanan NestJS modular yang terintegrasi dengan shared library API internal',
          'Terverifikasi bersama tim QA melalui siklus regresi menyeluruh',
        ]),
        titleEn: 'MCU ENTERPRISE SYSTEM',
        badgeLabelEn: 'BACKEND & API',
        descriptionEn:
          'Core enterprise application modules powered by NestJS, PostgreSQL, and Sequelize with strict API contracts, query optimization, and scalable service boundaries.',
        highlightsEn: JSON.stringify([
          'Database query tuning and indexing for fast transactional lookups',
          'Clean modular NestJS services integrated with internal shared API libraries',
          'Verified with QA across end-to-end regression cycles',
        ]),
        sortOrder: 3,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: uuid('project-shared-libs'),
        slug: 'shared-libs',
        category: 'frontend',
        year: '2025–2026',
        bgColor: 'bg-[#E9D8FD]',
        rotate: 'md:-rotate-1',
        colSpan: 'md:col-span-7',
        artStyle: 'shared-libs',
        stack: JSON.stringify(['TypeScript', 'React', 'Tailwind CSS', 'Ant Design', 'Styled Components']),
        titleId: '10+ SHARED LIBRARY INTERNAL',
        badgeLabelId: 'ARSITEKTUR',
        descriptionId:
          'Sistem komponen UI reusable dan library client API terstandarisasi yang digunakan di lebih dari 10 proyek perusahaan untuk mempercepat pengiriman dan menjaga konsistensi desain.',
        highlightsId: JSON.stringify([
          'Membangun 10+ library komponen dan sistem API internal',
          'Mengurangi boilerplate saat slicing UI dan integrasi halaman API',
          'Menjaga kontrak TypeScript yang ketat dan arsitektur modular',
        ]),
        titleEn: '10+ INTERNAL SHARED LIBRARIES',
        badgeLabelEn: 'ARCHITECTURE',
        descriptionEn:
          'Reusable UI component systems and standardized API client libraries shared across more than 10 company projects to accelerate delivery and enforce design consistency.',
        highlightsEn: JSON.stringify([
          'Built 10+ internal component and API system libraries',
          'Reduced boilerplate across UI slicing and API integration pages',
          'Maintained strict TypeScript contracts and modular architecture',
        ]),
        sortOrder: 4,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
    ]);

    await queryInterface.bulkInsert('portfolio_experiences', [
      {
        id: uuid('exp-vanz'),
        companyName: 'PT VANZ INOVATIF TEKNOLOGI',
        shortCode: 'VANZ',
        addressId: 'Jakarta, Indonesia',
        addressEn: 'Jakarta, Indonesia',
        roles: JSON.stringify([
          {
            positionId: 'FULLTIME',
            nameId: 'FULLTIME — SOFTWARE DEVELOPER',
            descriptionId:
              'Menangani 10+ proyek end-to-end di sisi frontend dan backend. Berkontribusi pada sistem enterprise berskala besar seperti Ojire Anyware, Honda Orico, dan MCU, serta 10+ library komponen & API internal.',
            positionEn: 'FULLTIME',
            nameEn: 'FULLTIME — SOFTWARE DEVELOPER',
            descriptionEn:
              'Handling 10+ projects end-to-end across frontend and backend. Contributed to large-scale enterprise systems including Ojire Anyware, Honda Orico, and MCU, plus 10+ internal component & API libraries.',
            startAt: 2026,
            endAt: 2027,
            isOngoing: true,
          },
          {
            positionId: 'MAGANG',
            nameId: 'MAGANG — FULL STACK DEVELOPER',
            descriptionId:
              'Membangun fitur produksi menggunakan React, React Native, Remix, NestJS, Tailwind CSS, Ant Design, PostgreSQL, Sequelize, dan TypeScript. Mengoptimasi performa end-to-end hingga respons < 1 detik.',
            positionEn: 'INTERNSHIP',
            nameEn: 'INTERN — FULL STACK DEVELOPER',
            descriptionEn:
              'Built production features using React, React Native, Remix, NestJS, Tailwind CSS, Ant Design, PostgreSQL, Sequelize, and TypeScript. Optimized end-to-end performance to achieve < 1s response times.',
            startAt: 2025,
            endAt: 2026,
            isOngoing: false,
          },
        ]),
        sortOrder: 1,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
    ]);

    await queryInterface.bulkInsert('portfolio_educations', [
      {
        id: uuid('edu-unsia'),
        kind: 'EDUCATION',
        name: 'UNIVERSITAS SIBER MUHAMMADIYAH',
        startAt: 2026,
        endAt: 2030,
        isOngoing: true,
        location: 'Yogyakarta',
        degreeOrProgramId: 'Teknik Informatika',
        degreeOrProgramEn: 'Informatics Engineering',
        summaryId:
          'Menempuh pendidikan Sarjana Teknik Informatika sambil bekerja penuh waktu sebagai Software Developer.',
        summaryEn:
          "Pursuing a Bachelor's degree in Informatics Engineering while working full-time as a Software Developer.",
        highlightsId: JSON.stringify([
          'Memperdalam fundamental ilmu komputer, algoritma, dan arsitektur perangkat lunak',
          'Menerapkan pengalaman rekayasa full-stack skala produksi pada proyek akademik',
        ]),
        highlightsEn: JSON.stringify([
          'Deepening computer science fundamentals, algorithms, and software architecture',
          'Applying production full-stack engineering experience to academic projects',
        ]),
        tagsId: JSON.stringify(['Teknik Informatika', 'Arsitektur Software', 'Fundamental CS']),
        tagsEn: JSON.stringify(['Informatics Engineering', 'Software Architecture', 'CS Fundamentals']),
        cardClass: '-rotate-1',
        sortOrder: 1,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: uuid('edu-alhidayah'),
        kind: 'EDUCATION',
        name: 'MA AL - HIDAYAH',
        startAt: 2017,
        endAt: 2020,
        isOngoing: false,
        location: 'Cianjur, Jawa Barat',
        degreeOrProgramId: 'Ilmu Pengetahuan Sosial',
        degreeOrProgramEn: 'Social Science',
        summaryId: 'Menyelesaikan pendidikan menengah atas jurusan IPS di Cianjur, Jawa Barat.',
        summaryEn: 'Completed senior high school education in Social Science in Cianjur, West Java.',
        highlightsId: JSON.stringify(['Lulus tahun 2020 dengan kemampuan analitis dan komunikasi yang baik']),
        highlightsEn: JSON.stringify(['Graduated in 2020 with strong analytical and communication skills']),
        tagsId: JSON.stringify(['IPS', 'Cianjur']),
        tagsEn: JSON.stringify(['Social Science', 'Cianjur']),
        cardClass: 'rotate-1',
        sortOrder: 2,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: uuid('bc-sanbercode'),
        kind: 'BOOTCAMP',
        name: 'SANBERCODE',
        isOngoing: false,
        periodLabelId: 'DES 2024 – JAN 2025',
        periodLabelEn: 'DEC 2024 – JAN 2025',
        location: 'Indonesia',
        serviceById: 'PELATIHAN INTENSIF',
        serviceByEn: 'INTENSIVE TRAINING',
        degreeOrProgramId: 'NestJS Remix Fullstack Development',
        degreeOrProgramEn: 'NestJS Remix Fullstack Development',
        summaryId:
          'Menyelesaikan pelatihan intensif 2 bulan dengan fokus membangun RESTful API memakai Express & NestJS serta front-end dengan Remix.',
        summaryEn:
          'Completed a 2-month intensive training focused on building RESTful APIs with Express and NestJS, and using Remix for front-end development.',
        highlightsId: JSON.stringify([
          'Membangun RESTful API menggunakan Express & NestJS',
          'Mengimplementasikan aplikasi front-end SSR memakai Remix',
          'Membangun 2 website full-stack termasuk blog dan situs e-commerce',
        ]),
        highlightsEn: JSON.stringify([
          'Built RESTful APIs using Express & NestJS',
          'Implemented SSR front-end applications using Remix',
          'Built 2 full-stack websites, including a blog and an e-commerce site',
        ]),
        tagsId: JSON.stringify(['NestJS', 'Remix', 'Express', 'Fullstack']),
        tagsEn: JSON.stringify(['NestJS', 'Remix', 'Express', 'Fullstack']),
        cardClass: 'bg-[#B2F2BB] -rotate-2',
        sortOrder: 1,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: uuid('bc-idcamp'),
        kind: 'BOOTCAMP',
        name: 'IDCAMP DICODING',
        isOngoing: false,
        periodLabelId: 'SEP 2023 – MEI 2025',
        periodLabelEn: 'SEP 2023 – MAY 2025',
        location: 'Indonesia',
        serviceById: 'INDOSAT OOREDOO HUTCHISON',
        serviceByEn: 'INDOSAT OOREDOO HUTCHISON',
        degreeOrProgramId: 'Frontend Web & ReactJS Development',
        degreeOrProgramEn: 'Frontend Web & ReactJS Development',
        summaryId:
          'Menyelesaikan dua jalur belajar masing-masing 6 bulan dari dasar hingga mahir untuk Frontend Web Development (Sep 2023 – Feb 2024) dan ReactJS Development (Des 2024 – Mei 2025).',
        summaryEn:
          'Completed two 6-month learning tracks from basic to advanced levels covering Frontend Web Development (Sep 2023 – Feb 2024) and ReactJS Development (Dec 2024 – May 2025).',
        highlightsId: JSON.stringify([
          'Menyelesaikan lebih dari 10 proyek dengan HTML, CSS, SASS, Tailwind, JavaScript, dan library lain',
          'Menyelesaikan lebih dari 3 proyek ReactJS dari tingkat pemula hingga mahir',
        ]),
        highlightsEn: JSON.stringify([
          'Finished over 10 projects using HTML, CSS, SASS, Tailwind, JavaScript, and other libraries',
          'Completed over 3 ReactJS projects from beginner to advanced level',
        ]),
        tagsId: JSON.stringify(['ReactJS', 'Tailwind CSS', 'SASS', 'JavaScript']),
        tagsEn: JSON.stringify(['ReactJS', 'Tailwind CSS', 'SASS', 'JavaScript']),
        cardClass: 'bg-[#FFE066] rotate-1',
        sortOrder: 2,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: uuid('bc-lumoshive'),
        kind: 'BOOTCAMP',
        name: 'LUMOSHIVE',
        isOngoing: false,
        periodLabelId: 'OKT 2024 – DES 2024',
        periodLabelEn: 'OCT 2024 – DEC 2024',
        location: 'Indonesia',
        serviceById: 'BOOTCAMP AKADEMI',
        serviceByEn: 'ACADEMY BOOTCAMP',
        degreeOrProgramId: 'ReactJS Frontend Development',
        degreeOrProgramEn: 'ReactJS Frontend Development',
        summaryId:
          'Menyelesaikan pelatihan 3 bulan yang berfokus pada pengembangan website interaktif dan responsif menggunakan ReactJS.',
        summaryEn:
          'Completed a 3-month training focused on developing interactive and responsive websites using ReactJS.',
        highlightsId: JSON.stringify([
          'Membangun dan men-deploy lebih dari 10 proyek web ReactJS responsif',
          'Meningkatkan kemampuan pengembangan front-end dan manajemen proyek',
        ]),
        highlightsEn: JSON.stringify([
          'Built and deployed over 10 responsive ReactJS web projects',
          'Enhanced both front-end development skills and project management capabilities',
        ]),
        tagsId: JSON.stringify(['ReactJS', 'UI Responsif', 'Deployment', 'Manajemen Proyek']),
        tagsEn: JSON.stringify(['ReactJS', 'Responsive UI', 'Deployment', 'Project Mgmt']),
        cardClass: 'bg-[#A5D8FF] -rotate-1',
        sortOrder: 3,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: uuid('bc-candradimuka'),
        kind: 'BOOTCAMP',
        name: 'CANDRADIMUKA',
        isOngoing: false,
        periodLabelId: 'JUN 2024 – AGU 2024',
        periodLabelEn: 'JUN 2024 – AUG 2024',
        location: 'Bandung, Jawa Barat',
        serviceById: 'JABAR CODING CAMP',
        serviceByEn: 'JABAR CODING CAMP',
        degreeOrProgramId: 'Golang Next.js Fullstack Development',
        degreeOrProgramEn: 'Golang Next.js Fullstack Development',
        summaryId:
          'Menyelesaikan coding camp fullstack selama 3 bulan dengan materi Golang, ReactJS, dan Next.js yang diselenggarakan oleh Jabar Digital Service.',
        summaryEn:
          'Completed a 3-month fullstack coding camp in Golang, ReactJS, and Next.js organized by Jabar Digital Service.',
        highlightsId: JSON.stringify([
          'Mengembangkan RESTful API menggunakan Golang',
          'Membangun dua proyek website full-stack memakai ReactJS & Next.js',
          'Mendapatkan pengalaman praktik langsung baik di sisi front-end maupun back-end',
        ]),
        highlightsEn: JSON.stringify([
          'Developed a RESTful API using Golang',
          'Built two full-stack website projects with ReactJS & Next.js',
          'Gained hands-on experience in both front-end and back-end development',
        ]),
        tagsId: JSON.stringify(['Golang', 'Next.js', 'ReactJS', 'RESTful API']),
        tagsEn: JSON.stringify(['Golang', 'Next.js', 'ReactJS', 'RESTful API']),
        cardClass: 'bg-[#E9D8FD] rotate-2',
        sortOrder: 4,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
    ]);

    const certificates = [
      { name: 'Belajar Dasar Pemrograman Web', issuer: 'Dicoding Indonesia', category: 'WEB', credentialId: 'L4PQ5VER4ZO1', url: 'https://www.dicoding.com/certificates/L4PQ5VER4ZO1', bg: 'bg-white' },
      { name: 'Belajar Dasar Pemrograman Javascript', issuer: 'Dicoding Indonesia', category: 'JS', credentialId: '07Z641EDWPQR', url: 'https://www.dicoding.com/certificates/07Z641EDWPQR', bg: 'bg-[#FFE066]' },
      { name: 'Belajar Membuat Front-End Web untuk Pemula', issuer: 'Dicoding Indonesia', category: 'FRONTEND', credentialId: 'GRX548Y0VP0M', url: 'https://www.dicoding.com/certificates/GRX548Y0VP0M', bg: 'bg-white' },
      { name: 'Belajar Fundamental Front-End Web Development', issuer: 'Dicoding Indonesia', category: 'FRONTEND', credentialId: '1OP8W5DYLXQK', url: 'https://www.dicoding.com/certificates/1OP8W5DYLXQK', bg: 'bg-[#B2F2BB]' },
      { name: 'Belajar Pengembangan Web Intermediate', issuer: 'Dicoding Indonesia', category: 'WEB', credentialId: '4EXGQ9YE1ZRL', url: 'https://www.dicoding.com/certificates/4EXGQ9YE1ZRL', bg: 'bg-white' },
      { name: 'Front-End Web Development with React.js', issuer: 'Bootcamp / Google Drive', category: 'REACT', credentialId: '1UWA6acPFS_XRZbNncjXut6p4jOtsmxuv', url: 'https://drive.google.com/file/d/1UWA6acPFS_XRZbNncjXut6p4jOtsmxuv/view', previewEmbedUrl: 'https://drive.google.com/file/d/1UWA6acPFS_XRZbNncjXut6p4jOtsmxuv/preview', bg: 'bg-[#A5D8FF]' },
      { name: 'Belajar Membuat Aplikasi Web dengan React', issuer: 'Dicoding Indonesia', category: 'REACT', credentialId: 'KEXLYKJNWZG2', url: 'https://www.dicoding.com/certificates/KEXLYKJNWZG2', bg: 'bg-white' },
      { name: 'Belajar Fundamental Aplikasi Web dengan React', issuer: 'Dicoding Indonesia', category: 'REACT', credentialId: '6RPNRD915X2M', url: 'https://www.dicoding.com/certificates/6RPNRD915X2M', bg: 'bg-[#E9D8FD]' },
      { name: 'Menjadi React Web Developer Expert', issuer: 'Dicoding Indonesia', category: 'REACT EXPERT', credentialId: '81P2KNL1QXOY', url: 'https://www.dicoding.com/certificates/81P2KNL1QXOY', bg: 'bg-[#FFE066]' },
      { name: 'Golang - Next JS Superbootcamp', issuer: 'Candradimuka JCC', category: 'FULLSTACK', credentialId: '1TZlXBI48PThsbCr-AXU8PoCzS17hKL1t', url: 'https://drive.google.com/file/d/1TZlXBI48PThsbCr-AXU8PoCzS17hKL1t/view?usp=sharing', previewEmbedUrl: 'https://drive.google.com/file/d/1TZlXBI48PThsbCr-AXU8PoCzS17hKL1t/preview', bg: 'bg-[#B2F2BB]' },
      { name: 'Belajar Dasar AI', issuer: 'Dicoding Indonesia', category: 'AI', credentialId: '0LZ05E0DNX65', url: 'https://www.dicoding.com/certificates/0LZ05E0DNX65', bg: 'bg-white' },
      { name: 'Belajar Dasar Cloud and Gen AI di AWS', issuer: 'Dicoding × AWS', category: 'CLOUD & AI', credentialId: 'GRX5JERKKX0M', url: 'https://www.dicoding.com/certificates/GRX5JERKKX0M', bg: 'bg-[#A5D8FF]' },
      { name: 'Belajar Dasar Visualisasi Data', issuer: 'Dicoding Indonesia', category: 'DATA', credentialId: '98XWL4WD9ZM3', url: 'https://www.dicoding.com/certificates/98XWL4WD9ZM3', bg: 'bg-white' },
    ].map((c, idx) => ({
      id: uuid(`cert-${c.credentialId}`),
      name: c.name,
      issuer: c.issuer,
      category: c.category,
      credentialId: c.credentialId,
      url: c.url,
      previewEmbedUrl: c.previewEmbedUrl ?? null,
      bg: c.bg,
      sortOrder: idx + 1,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    }));

    await queryInterface.bulkInsert('portfolio_certificates', certificates);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('portfolio_certificates', null, {});
    await queryInterface.bulkDelete('portfolio_educations', null, {});
    await queryInterface.bulkDelete('portfolio_experiences', null, {});
    await queryInterface.bulkDelete('portfolio_projects', null, {});
    await queryInterface.bulkDelete('portfolio_skills', null, {});
    await queryInterface.bulkDelete('portfolio_site_profiles', { id: 'default' }, {});
  },
};
