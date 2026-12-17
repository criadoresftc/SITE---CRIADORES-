import { PrismaClient, MemberRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function seed(): Promise<void> {
  const adminName = process.env.SEED_ADMIN_NAME ?? 'Admin Criadores';
  const adminEmail = (
    process.env.SEED_ADMIN_EMAIL ?? 'admin@criadores21078.com'
  )
    .trim()
    .toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? 'Admin@21078';

  const existingAdmin = await prisma.member.findUnique({
    where: { email: adminEmail },
  });

  if (existingAdmin) {
    console.log(`Admin inicial já existe: ${adminEmail}`);
    return;
  }

  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.member.create({
    data: {
      name: adminName,
      email: adminEmail,
      passwordHash,
      role: MemberRole.ADMIN,
      department: 'Diretoria',
      isActive: true,
    },
  });

  console.log(`Admin inicial criado com sucesso: ${adminEmail}`);
}

seed()
  .catch((error: unknown) => {
    console.error('Erro ao executar seed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
