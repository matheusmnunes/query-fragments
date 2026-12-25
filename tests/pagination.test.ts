import { describe, expect, it } from 'vitest';
import { schema } from 'sql-string-ts';
import { generatePagination } from '../src/core.js';
import { selectBuilder } from '../src/select-builder.js';

const clients = schema({
    table: 'clients',
    alias: 'c',
    columns: { id: 'id', name: 'name', active: 'active' },
});

const normalize = (sql: string) => sql.replace(/\s+/g, ' ').trim();

describe('generatePagination', () => {
    it.each([
        { start: 20, limit: 10, values: [10, 20] },
        { start: 0, limit: 10, values: [10, 0] },
    ])('binds limit and offset for start $start', ({ start, limit, values }) => {
        const fragment = generatePagination(start, limit);

        expect(normalize(fragment.text)).toBe('$1 OFFSET $2');
        expect(fragment.values).toEqual(values);
    });

    it.each([
        { start: -1, limit: 10 },
        { start: 0, limit: 0 },
        { start: 0, limit: -1 },
    ])('returns an empty fragment for start $start and limit $limit', ({ start, limit }) => {
        const fragment = generatePagination(start, limit);

        expect(fragment.text).toBe('');
        expect(fragment.values).toEqual([]);
    });
});

describe('selectBuilder pagination', () => {
    it('generates LIMIT and OFFSET parameters', () => {
        const query = selectBuilder()
            .select(clients.id)
            .from(clients)
            .pagination(20, 10)
            .build();

        expect(normalize(query.text)).toMatch(/ LIMIT \$1 OFFSET \$2$/);
        expect(query.values).toEqual([10, 20]);
    });

    it('numbers pagination parameters after filter parameters', () => {
        const query = selectBuilder()
            .select(clients.id)
            .from(clients)
            .where(clients, { active: 1 })
            .end()
            .pagination(20, 10)
            .build();

        expect(normalize(query.text)).toMatch(/\$1\) LIMIT \$2 OFFSET \$3$/);
        expect(query.values).toEqual([1, 10, 20]);
    });
});
