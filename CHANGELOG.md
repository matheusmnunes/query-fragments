# Changelog

## 0.1.1

### Corrigido

- Remove o prefixo das colunas no INSERT, permitindo usar schemas com alias.

### Adicionado

- Opção `prefix` no `updateBuilder` para controlar os prefixos das colunas no `SET` e no `WHERE`. Quando omitida, acompanha `alias`, preservando o comportamento anterior.
- Configuração parcial do `updateBuilder`: opções omitidas mantêm os valores padrão (`alias: false` e `quote: true`).
