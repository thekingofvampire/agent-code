/**
 * 对话数据访问层
 */

import { AppDataSource } from '../config';
import { Conversation } from '../entities/Conversation';
import { FindOptionsWhere } from 'typeorm';

export class ConversationRepository {
  private repository = AppDataSource.getRepository(Conversation);

  /**
   * 创建对话
   */
  async create(data: Partial<Conversation>): Promise<Conversation> {
    const conversation = this.repository.create(data);
    return await this.repository.save(conversation);
  }

  /**
   * 根据 ID 查找对话
   */
  async findById(id: string): Promise<Conversation | null> {
    return await this.repository.findOne({
      where: { id },
      relations: ['messages'],
    });
  }

  /**
   * 根据 ID 查找对话（不含消息）
   */
  async findByIdWithoutMessages(id: string): Promise<Conversation | null> {
    return await this.repository.findOne({
      where: { id },
    });
  }

  /**
   * 查找所有对话
   */
  async findAll(options?: {
    status?: 'active' | 'archived' | 'deleted';
    limit?: number;
    offset?: number;
  }): Promise<{ conversations: Conversation[]; total: number }> {
    const where: FindOptionsWhere<Conversation> = {};
    if (options?.status) {
      where.status = options.status;
    }

    const [conversations, total] = await this.repository.findAndCount({
      where,
      order: { updatedAt: 'DESC' },
      take: options?.limit || 50,
      skip: options?.offset || 0,
    });

    return { conversations, total };
  }

  /**
   * 更新对话
   */
  async update(
    id: string,
    data: Partial<Conversation>
  ): Promise<Conversation | null> {
    await this.repository.update(id, data);
    return await this.findById(id);
  }

  /**
   * 删除对话（软删除）
   */
  async softDelete(id: string): Promise<boolean> {
    const result = await this.repository.update(id, { status: 'deleted' });
    return result.affected ? result.affected > 0 : false;
  }

  /**
   * 永久删除对话
   */
  async hardDelete(id: string): Promise<boolean> {
    const result = await this.repository.delete(id);
    return result.affected ? result.affected > 0 : false;
  }

  /**
   * 搜索对话
   */
  async search(keyword: string): Promise<Conversation[]> {
    return await this.repository
      .createQueryBuilder('conversation')
      .where('conversation.title LIKE :keyword', { keyword: `%${keyword}%` })
      .orWhere('conversation.metadata LIKE :keyword', { keyword: `%${keyword}%` })
      .orderBy('conversation.updatedAt', 'DESC')
      .getMany();
  }
}

export default new ConversationRepository();
