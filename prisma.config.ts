import 'dotenv/config'
import { defineConfig } from 'prisma/config'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'

export default defineConfig({
  schema: './prisma/schema.prisma',
  datasource: {
    // Migrations use the direct (non-pooled) URL so DDL works correctly
    url: process.env.DATABASE_URL_UNPOOLED,
  },
  migrate: {
    async adapter() {
      const pool = new Pool({ connectionString: process.env.DATABASE_URL_UNPOOLED })
      return new PrismaPg(pool)
    },
  },
})
