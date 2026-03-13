/**
 * 工具执行记录数据访问层
 */

import { AppDataSource } from '../config';
import { ToolExecution } from '../entities/ToolExecution';

export class ToolExecutionRepository {
  private repository = AppDataSource.getRepository(ToolExecution);

  /**
   * 创建工具执行记录
   */
  async create(data: Partial<ToolExecution>): Promise<ToolExecution> {
    const execution = this.repository.create(data);
    return await this.repository.save(execution);
  }

  /**
   * 批量创建工具执行记录
   */
  async createMany(executions: Partial<ToolExecution>[]): Promise<ToolExecution[]> {
    const entities = this.repository.create(executions);
    return await this.repository.save(entities);
  }

  /**
   * 根据 ID 查找
   */
  async findById(id: string): Promise<ToolExecution | null> {
    return await this.repository.findOne({ where: { id } });
  }

  /**
   * 查找消息的所有工具执行记录
   */
  async findByMessageId(messageId: string): Promise<ToolExecution[]> {
    return await this.repository.find({
      where: { messageId },
      order: { startTime: 'ASC' },
    });
  }

  /**
   * 查找特定工具的执行记录
   */
  async findByToolName(
    toolName: string,
    options?: { limit?: number; offset?: number }
  ): Promise<{ executions: ToolExecution[]; total: number }> {
    const [executions, total] = await this.repository.findAndCount({
      where: { toolName },
      order: { createdAt: 'DESC' },
      take: options?.limit || 50,
      skip: options?.offset || 0,
    });

    return { executions, total };
  }

  /**
   * 统计工具使用情况
   */
  async getToolUsageStats(): Promise<
    Array<{ toolName: string; count: number; avgDuration: number }>
  > {
    return await this.repository
      .createQueryBuilder('execution')
      .select('execution.toolName', 'toolName')
      .addSelect('COUNT(*)', 'count')
      .addSelect('AVG(execution.duration)', 'avgDuration')
      .groupBy('execution.toolName')
      .orderBy('count', 'DESC')
      .getRawMany();
  }

  /**
   * 删除工具执行记录
   */
  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete(id);
    return result.affected ? result.affected > 0 : false;
  }
}

export default new ToolExecutionRepository();
