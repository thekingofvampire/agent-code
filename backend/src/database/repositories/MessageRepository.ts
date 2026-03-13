/**
 * 消息数据访问层
 */

import { AppDataSource } from '../config';
import { Message } from '../entities/Message';

export class MessageRepository {
  private repository = AppDataSource.getRepository(Message);

  /**
   * 创建消息
   */
  async create(data: Partial<Message>): Promise<Message> {
    const message = this.repository.create(data);
    return await this.repository.save(message);
  }

  /**
   * 批量创建消息
   */
  async createMany(messages: Partial<Message>[]): Promise<Message[]> {
    const entities = this.repository.create(messages);
    return await this.repository.save(entities);
  }

  /**
   * 根据 ID 查找消息
   */
  async findById(id: string): Promise<Message | null> {
    return await this.repository.findOne({
      where: { id },
      relations: ['toolExecutions'],
    });
  }

  /**
   * 查找对话的所有消息
   */
  async findByConversationId(conversationId: string): Promise<Message[]> {
    return await this.repository.find({
      where: { conversationId },
      order: { createdAt: 'ASC' },
      relations: ['toolExecutions'],
    });
  }

  /**
   * 更新消息
   */
  async update(id: string, data: Partial<Message>): Promise<Message | null> {
    await this.repository.update(id, data);
    return await this.findById(id);
  }

  /**
   * 删除消息
   */
  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete(id);
    return result.affected ? result.affected > 0 : false;
  }

  /**
   * 删除对话的所有消息
   */
  async deleteByConversationId(conversationId: string): Promise<number> {
    const result = await this.repository.delete({ conversationId });
    return result.affected || 0;
  }

  /**
   * 统计对话的消息数量
   */
  async countByConversationId(conversationId: string): Promise<number> {
    return await this.repository.count({ where: { conversationId } });
  }
}

export default new MessageRepository();
