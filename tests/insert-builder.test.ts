import { expect, it } from 'vitest';
import { schema, selectAll } from 'sql-string-ts';
import { insertBuilder } from '../src/insert-builder.js';

it('omits the schema alias from INSERT columns while preserving values and SELECT prefixes', () => {
    const phones = schema({
        table: 'clients_phones',
        alias: 'cp',
        columns: {
            client_id: 'client_id',
            phone_type_id: 'phone_type_id',
            number: 'number',
            main: 'main',
        },
    });

    const query = insertBuilder()
        .into(phones)
        .values({ client_id: 30, phone_type_id: 1, number: '11999999999', main: 0 })
        .build();

    expect(query.sql).toBe(
        'INSERT INTO clients_phones (client_id, phone_type_id, number, main) VALUES (?, ?, ?, ?)',
    );
    expect(query.values).toEqual([30, 1, '11999999999', 0]);
    expect(selectAll(phones, { as: false }).sql).toBe(
        'cp.client_id, cp.phone_type_id, cp.number, cp.main',
    );
});
