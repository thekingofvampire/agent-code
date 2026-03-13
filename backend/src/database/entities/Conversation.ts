/**
 * 对话实体
 */

import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Message } from './Message';

@Entity('conversations')
export class Conversation {
  @PrimaryColumn()
  id: string;

  @Column({ nullable: true })
  title?: string;

  @Column({ type: 'simple-json', nullable: true })
  metadata?: {
    intent?: string;
    complexity?: string;
    confidence?: string;
    [key: string]: any;
  };

  @Column({ default: 'active' })
  status: 'active' | 'archived' | 'deleted';

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => Message, (message) => message.conversation)
  messages: Message[];
}
