import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe, VersioningType } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/database/prisma.service';

/**
 * End-to-End tests for the Auth + Posts flow, including Phase 2 pagination.
 *
 * These tests spin up the full NestJS application (including Prisma, JWT, guards)
 * against the real Docker Postgres instance. They verify:
 *   1. The register → login → create post → list posts "happy path".
 *   2. The paginated response shape (posts array + meta object).
 *   3. Validation error cases (bad page/limit values) at the HTTP layer —
 *      this is intentionally tested here (not in unit tests) because the
 *      ValidationPipe with transform:true only runs in the full HTTP stack.
 *
 * PREREQUISITE: Docker DB must be running (`npm run db:up`).
 *   SOURCE: docs/testing.md §2 — E2E tests require the Docker DB.
 */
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

  // ---------------------------------------------------------------------------
  // Auth flow
  // ---------------------------------------------------------------------------

  it('/api/v1/auth/register (POST) - should register a new user', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send(testUser)
      .expect(201);

    expect(response.body).toHaveProperty('id');
    expect(response.body.email).toBe(testUser.email);
    expect(response.body).not.toHaveProperty('passwordHash'); // Never leak passwords
  });

  it('/api/v1/auth/login (POST) - should return an access token', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send(testUser)
      .expect(200);

    expect(response.body).toHaveProperty('accessToken');
    accessToken = response.body.accessToken;
  });

  it('/api/v1/auth/me (GET) - should return the authenticated user', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(response.body.email).toBe(testUser.email);
    expect(response.body).toHaveProperty('id');
    expect(response.body).not.toHaveProperty('passwordHash');
  });

  it('/api/v1/auth/me (GET) - should reject if unauthenticated', async () => {
    await request(app.getHttpServer()).get('/api/v1/auth/me').expect(401);
  });

  // ---------------------------------------------------------------------------
  // Create post
  // ---------------------------------------------------------------------------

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

  it('/api/v1/posts/:id (GET) - should return a single post', async () => {
    const response = await request(app.getHttpServer())
      .get(`/api/v1/posts/${postId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(response.body.id).toBe(postId);
    expect(response.body.content).toBe('Hello this is an E2E test post.');
    expect(response.body.status).toBe('DRAFT');
    expect(response.body).toHaveProperty('createdAt');
  });

  it('/api/v1/posts/:id (GET) - should reject if unauthenticated', async () => {
    await request(app.getHttpServer()).get(`/api/v1/posts/${postId}`).expect(401);
  });

  it('/api/v1/posts (POST) - should reject if unauthenticated', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/posts')
      .send({ content: 'I am a hacker' })
      .expect(401);
  });

  // ---------------------------------------------------------------------------
  // Update post
  // ---------------------------------------------------------------------------

  it('/api/v1/posts/:id (PATCH) - should update content', async () => {
    const response = await request(app.getHttpServer())
      .patch(`/api/v1/posts/${postId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ content: 'Updated E2E content' })
      .expect(200);

    expect(response.body.content).toBe('Updated E2E content');
    expect(response.body.status).toBe('DRAFT');
    expect(response.body).toHaveProperty('updatedAt');
  });

  it('/api/v1/posts/:id (PATCH) - should update scheduledFor and set status to SCHEDULED', async () => {
    const futureDate = '2027-06-15T10:00:00.000Z';
    const response = await request(app.getHttpServer())
      .patch(`/api/v1/posts/${postId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ scheduledFor: futureDate })
      .expect(200);

    expect(response.body.status).toBe('SCHEDULED');
    expect(response.body.scheduledFor).toBe(futureDate);
  });

  it('/api/v1/posts/:id (PATCH) - should remove scheduledFor and revert to DRAFT', async () => {
    const response = await request(app.getHttpServer())
      .patch(`/api/v1/posts/${postId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ scheduledFor: null })
      .expect(200);

    expect(response.body.status).toBe('DRAFT');
    expect(response.body.scheduledFor).toBeNull();
  });

  it('/api/v1/posts/:id (PATCH) - should reject if unauthenticated', async () => {
    await request(app.getHttpServer())
      .patch(`/api/v1/posts/${postId}`)
      .send({ content: 'Hacked' })
      .expect(401);
  });

  it('/api/v1/posts/:id (PATCH) - should return 404 for non-existent post', async () => {
    await request(app.getHttpServer())
      .patch('/api/v1/posts/00000000-0000-0000-0000-000000000000')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ content: 'Ghost' })
      .expect(404);
  });

  it('/api/v1/posts/:id (PATCH) - should return 400 for empty body (no fields)', async () => {
    await request(app.getHttpServer())
      .patch(`/api/v1/posts/${postId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({})
      .expect(400);
  });

  // ---------------------------------------------------------------------------
  // Paginated list — happy path (content was updated above, verify it)
  // ---------------------------------------------------------------------------

  it('/api/v1/posts (GET) - should return paginated response with meta', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/posts')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    // Phase 2 response shape: { posts: [...], meta: { total, page, limit, totalPages } }
    expect(response.body.posts).toBeDefined();
    expect(response.body.meta).toBeDefined();

    expect(response.body.posts.length).toBeGreaterThanOrEqual(1);
    // Content should reflect the PATCH update from earlier tests
    expect(response.body.posts[0].id).toBe(postId);

    // Defaults: page=1, limit=20
    expect(response.body.meta.page).toBe(1);
    expect(response.body.meta.limit).toBe(20);
    expect(response.body.meta.total).toBeGreaterThanOrEqual(1);
    expect(response.body.meta.totalPages).toBeGreaterThanOrEqual(1);
  });

  it('/api/v1/posts?page=1&limit=1 (GET) - should respect custom pagination params', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/posts?page=1&limit=1')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    // Only 1 post per page
    expect(response.body.posts).toHaveLength(1);
    expect(response.body.meta.page).toBe(1);
    expect(response.body.meta.limit).toBe(1);
  });

  // ---------------------------------------------------------------------------
  // Edge case: page beyond available data → 200 OK with empty posts array
  // This is intentional: "no results on this page" is not an error.
  // ---------------------------------------------------------------------------

  it('/api/v1/posts?page=999 (GET) - should return empty posts, HTTP 200', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/posts?page=999&limit=20')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(response.body.posts).toEqual([]);
    // meta.total reflects real total, meta.page reflects requested page
    expect(response.body.meta.total).toBeGreaterThanOrEqual(1);
    expect(response.body.meta.page).toBe(999);
  });

  // ---------------------------------------------------------------------------
  // Validation edge cases — these MUST be tested at E2E level because
  // ValidationPipe (with transform:true) only runs in the full HTTP stack.
  // ---------------------------------------------------------------------------

  it('/api/v1/posts?limit=0 (GET) - should return 400 (Min 1)', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/posts?limit=0')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(400);
  });

  it('/api/v1/posts?page=0 (GET) - should return 400 (Min 1)', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/posts?page=0')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(400);
  });

  it('/api/v1/posts?page=-1 (GET) - should return 400 (Min 1)', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/posts?page=-1')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(400);
  });

  it('/api/v1/posts?limit=101 (GET) - should return 400 (Max 100)', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/posts?limit=101')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(400);
  });

  // ---------------------------------------------------------------------------
  // Delete post — must run last (removes the shared test post)
  // ---------------------------------------------------------------------------

  it('/api/v1/posts/:id (DELETE) - should delete the post', async () => {
    const response = await request(app.getHttpServer())
      .delete(`/api/v1/posts/${postId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(response.body.success).toBe(true);
  });

  it('/api/v1/posts/:id (GET) - should return 404 after delete', async () => {
    await request(app.getHttpServer())
      .get(`/api/v1/posts/${postId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(404);
  });

  it('/api/v1/posts/:id (DELETE) - should reject if unauthenticated', async () => {
    await request(app.getHttpServer()).delete(`/api/v1/posts/${postId}`).expect(401);
  });
});
