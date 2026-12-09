import { expect, it } from 'vitest';
import { schema } from 'sql-string-ts';
import { updateBuilder } from '../src/update-builder.js';

const phones = schema({
    table: 'clients_phones',
    alias: 'cp',
    quote: '`',
    columns: { id: 'id', number: 'number', main: 'main' },
});

it.each([
    { config: {}, table: '`clients_phones`', prefix: '', quote: '`' },
    { config: { alias: true }, table: '`clients_phones` `cp`', prefix: '`cp`.', quote: '`' },
    { config: { alias: true, prefix: false }, table: '`clients_phones` `cp`', prefix: '', quote: '`' },
    { config: { quote: false }, table: 'clients_phones', prefix: '', quote: '' },
    { config: { alias: true, quote: false }, table: 'clients_phones cp', prefix: 'cp.', quote: '' },
])('applies UPDATE configuration $config to SET and WHERE groups', ({ config, table, prefix, quote }) => {
    const query = updateBuilder(config)
        .table(phones)
        .set({ number: '11999999999' })
        .where({ id: 30 })
        .and({ main: 1 })
        .end()
        .build();

    expect(query.sql.replace(/\s+/g, ' ').trim()).toBe(
        `UPDATE ${table} SET ${prefix}${quote}number${quote} = ? WHERE ( ${prefix}${quote}id${quote} = ?) AND ( ${prefix}${quote}main${quote} = ?)`,
    );
    expect(query.values).toEqual(['11999999999', 30, 1]);
});
