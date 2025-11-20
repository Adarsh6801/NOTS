import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, map, shareReplay } from 'rxjs';
import { RouteMeta } from '../models/meta.model';

@Injectable({ providedIn: 'root' })
export class MetaDataService {
    private http = inject(HttpClient);

    private meta$ = this.http
        .get<RouteMeta[]>('/assets/seo/metaData.json')
        .pipe(shareReplay(1));

    async getAll(): Promise<RouteMeta[]> {
        return firstValueFrom(this.meta$);
    }

    async getDefault(): Promise<RouteMeta | undefined> {
        return this.findByPath('/');
    }
    // Simple exact match by path; extend if using params like :brandSlug
    async findByPath(path: string): Promise<RouteMeta | undefined> {
        const items = await this.getAll();
        // Normalize trailing slash
        const norm = (p: string) => p.replace(/\/+$/, '') || '/';
        const target = norm(path);
        return items.find(i => norm(i.routePattern) === target);
    }
}