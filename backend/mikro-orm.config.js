import { defineConfig } from '@mikro-orm/postgresql';
import { Migrator } from '@mikro-orm/migrations';
import { Category } from './src/entities/Category.entity.js';
import { Transaction } from './src/entities/Transaction.entity.js';
export default defineConfig({
    entities: [Category, Transaction],
    dbName: process.env.DATABASE_NAME || 'money_track',
    host: process.env.DATABASE_HOST || 'db',
    port: parseInt(process.env.DATABASE_PORT || '5432'),
    user: process.env.DATABASE_USER || 'money_track_user',
    password: process.env.DATABASE_PASSWORD || 'money_track_password',
    migrations: {
        path: './migrations',
        pathTs: './migrations',
    },
    extensions: [Migrator],
    debug: process.env.NODE_ENV === 'development',
});
//# sourceMappingURL=mikro-orm.config.js.map