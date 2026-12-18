import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue, Worker } from 'bullmq';
import Redis from 'ioredis';

export interface CachedQuestion {
  id: string;
  prompt: string;
  points: number;
  options: Array<{ id: string; label: string; isCorrect: boolean }>;
}

@Injectable()
export class CbtQueueCacheService implements OnModuleDestroy {
  private readonly logger = new Logger(CbtQueueCacheService.name);
  private readonly memoryCache = new Map<string, string>();
  private redis: Redis | null = null;
  private redisReady = false;
  private gradingQueue: Queue<{ sessionId: string }> | null = null;
  private gradingWorker: Worker<{ sessionId: string }> | null = null;
  private gradingHandler: ((sessionId: string) => Promise<void>) | null = null;

  constructor(private readonly configService: ConfigService) {
    const redisUrl = this.configService.get<string>('REDIS_URL');
    if (redisUrl) {
      this.tryConnectRedis(redisUrl);
    }
  }

  private tryConnectRedis(redisUrl: string): void {
    const client = new Redis(redisUrl, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      retryStrategy: () => null,
    });

    client.on('error', () => {
      // Fall back to in-memory cache/queue when local Redis is not running
      this.redisReady = false;
    });

    client
      .connect()
      .then(() => {
        this.redis = client;
        this.redisReady = true;
        this.gradingQueue = new Queue<{ sessionId: string }>('cbt-grading', {
          connection: { url: redisUrl },
        });
        this.gradingWorker = new Worker<{ sessionId: string }>(
          'cbt-grading',
          async (job) => {
            if (this.gradingHandler) {
              await this.gradingHandler(job.data.sessionId);
            }
          },
          { connection: { url: redisUrl } },
        );
        this.logger.log('Connected to Redis & BullMQ for CBT Engine');
      })
      .catch(() => {
        this.redisReady = false;
        client.disconnect();
        this.logger.warn('Redis unavailable; using in-process CBT cache & async grading fallback');
      });
  }

  registerGradingHandler(handler: (sessionId: string) => Promise<void>): void {
    this.gradingHandler = handler;
  }

  async setJson(key: string, value: unknown, ttlSeconds = 7200): Promise<void> {
    const serialized = JSON.stringify(value);
    if (this.redisReady && this.redis) {
      await this.redis.set(key, serialized, 'EX', ttlSeconds);
      return;
    }
    this.memoryCache.set(key, serialized);
  }

  async getJson<T>(key: string): Promise<T | null> {
    if (this.redisReady && this.redis) {
      const raw = await this.redis.get(key);
      return raw ? (JSON.parse(raw) as T) : null;
    }
    const raw = this.memoryCache.get(key);
    return raw ? (JSON.parse(raw) as T) : null;
  }

  async enqueueGrading(sessionId: string): Promise<void> {
    if (this.redisReady && this.gradingQueue) {
      await this.gradingQueue.add(
        'grade-session',
        { sessionId },
        { jobId: `grade-${sessionId}`, removeOnComplete: true },
      );
      return;
    }

    if (this.gradingHandler) {
      const handler = this.gradingHandler;
      setImmediate(() => {
        void handler(sessionId);
      });
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.gradingWorker?.close();
    await this.gradingQueue?.close();
    this.redis?.disconnect();
  }
}
