/**
 * 工具执行记录实体
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Message } from './Message';

@Entity('tool_executions')
export class ToolExecution {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  messageId: string;

  @Column()
  toolName: string;

  @Column({ type: 'simple-json' })
  args: Record<string, any>;

  @Column('text')
  result: string;

  @Column({ nullable: true })
  error?: string;

  @Column()
  startTime: Date;

  @Column()
  endTime: Date;

  @Column()
  duration: number; // 毫秒

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => Message, (message) => message.toolExecutions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'messageId' })
  message: Message;
}
