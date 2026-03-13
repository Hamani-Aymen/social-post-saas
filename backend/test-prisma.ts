import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const pool = new Pool({ connectionString: 'abc' });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });
