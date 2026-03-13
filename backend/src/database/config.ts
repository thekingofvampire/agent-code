/**
 * 数据库配置
 */

import { DataSource } from 'typeorm';
import path from 'path';
import { Conversation } from './entities/Conversation';
import { Message } from './entities/Message';
import { ToolExecution } from './entities/ToolExecution';

// 数据库文件路径
const DB_PATH = path.join(__dirname, '../../data/agent.db');

export const AppDataSource = new DataSource({
  type: 'sqlite',
  database: DB_PATH,
  synchronize: true, // 开发环境自动同步，生产环境应设为 false
  logging: false,
  entities: [Conversation, Message, ToolExecution],
  migrations: [],
  subscribers: [],
});

/**
 * 初始化数据库连接
 */
export async function initializeDatabase() {
  try {
    // 检查是否已经初始化
    if (AppDataSource.isInitialized) {
      console.log('⚠️  Database already initialized, skipping...');
      return;
    }
    
    await AppDataSource.initialize();
    console.log('✅ Database initialized successfully');
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    throw error;
  }
}

/**
 * 关闭数据库连接
 */
export async function closeDatabase() {
  if (AppDataSource.isInitialized) {
    await AppDataSource.destroy();
    console.log('Database connection closed');
  }
}
