import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe, VersioningType } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/database/prisma.service';

describe('Auth & Posts Flow (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let accessToken: string;
  let postId: string;

  const testUser = {
    email: `e2e_${Date.now()}@example.com`,
    password: 'Password123!',
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    app.setGlobalPrefix('api');
    app.enableVersioning({ type: VersioningType.URI });

    // Apply the exact same global pipes as main.ts
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();

    // We should safely resolve PrismaService from app to ensure it exists
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    // Cleanup generated E2E user to avoid clutter
    if (prisma) {
      await prisma.user.deleteMany({
        where: { email: testUser.email },
      });
    }
    if (app) {
      await app.close();
    }
  });

  it('/api/v1/auth/register (POST) - should register a new user', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send(testUser)
      .expect(201);

    expect(response.body).toHaveProperty('id');
    expect(response.body.email).toBe(testUser.email);
    expect(response.body).not.toHaveProperty('passwordHash'); // Ensure we don't leak passwords!
  });

  it('/api/v1/auth/login (POST) - should return an access token', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send(testUser)
      .expect(200);

    expect(response.body).toHaveProperty('accessToken');
    accessToken = response.body.accessToken;
  });

  it('/api/v1/posts (POST) - should create a post if authenticated', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/posts')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ content: 'Hello this is an E2E test post.' })
      .expect(201);

    expect(response.body).toHaveProperty('id');
    expect(response.body.status).toBe('DRAFT');
    postId = response.body.id;
  });

  it('/api/v1/posts (POST) - should reject if unauthenticated', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/posts')
      .send({ content: 'I am a hacker' })
      .expect(401);
  });

  it('/api/v1/posts (GET) - should fetch the created post', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/posts')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    // Endpoint returns an array format inside an object based on the usecase Output wrapper
    expect(response.body.posts).toBeDefined();
    expect(response.body.posts.length).toBeGreaterThanOrEqual(1);
    expect(response.body.posts[0].id).toBe(postId);
    expect(response.body.posts[0].content).toBe('Hello this is an E2E test post.');
  });
});
