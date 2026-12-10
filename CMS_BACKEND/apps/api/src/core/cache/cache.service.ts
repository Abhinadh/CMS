import { Injectable, Logger } from '@nestjs/common';
import { CACHE_DEFAULT_TTL, CACHE_MAX_ENTRIES } from './cache.constants';

interface CacheEntry<T> {
  value: T;
  expires: number;
}

@Injectable()
export class CacheService {
  private readonly logger = new Logger(CacheService.name);
  private cache = new Map<string, CacheEntry<any>>();

  set<T>(key: string, value: T, ttl: number = CACHE_DEFAULT_TTL): void {
    if (this.cache.size >= CACHE_MAX_ENTRIES) {
      // Simple eviction: clear the cache if it exceeds max entries
      // A more robust implementation would use LRU eviction
      this.logger.warn(`Cache reached max entries (${CACHE_MAX_ENTRIES}). Clearing cache.`);
      this.cache.clear();
    }
    
    this.cache.set(key, {
      value,
      expires: Date.now() + ttl,
    });
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    if (Date.now() > entry.expires) {
      this.cache.delete(key);
      return null;
    }

    return entry.value as T;
  }

  delete(key: string): void {
    this.cache.delete(key);
  }

  deleteByPrefix(prefix: string): void {
    for (const key of this.cache.keys()) {
      if (key.startsWith(prefix)) {
        this.cache.delete(key);
      }
    }
  }

  clear(): void {
    this.cache.clear();
  }

  has(key: string): boolean {
    return this.get(key) !== null;
  }

  async getOrSet<T>(
    key: string,
    fetchFn: () => Promise<T>,
    ttl: number = CACHE_DEFAULT_TTL,
  ): Promise<T> {
    const cached = this.get<T>(key);
    if (cached !== null) {
      return cached;
    }

    const value = await fetchFn();
    this.set(key, value, ttl);
    return value;
  }
}
