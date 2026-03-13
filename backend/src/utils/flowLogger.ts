/**
 * 流程日志记录器
 * 记录 Agent 执行流程的每个步骤
 */

import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { FlowLog, NodeExecution } from '../types/flowLog';
import logger from './logger';

/**
 * FlowLogger 类
 * 负责记录和保存流程执行日志
 */
export class FlowLogger {
  private logsDir: string;
  private currentFlow: Partial<FlowLog> | null = null;
  private nodeExecutions: NodeExecution[] = [];

  constructor(logsDir: string = 'loginfo') {
    this.logsDir = logsDir;
    this.ensureLogDirectory();
  }

  /**
   * 确保日志目录存在
   */
  private ensureLogDirectory(): void {
    if (!fs.existsSync(this.logsDir)) {
      fs.mkdirSync(this.logsDir, { recursive: true });
      logger.info('Flow logs directory created', { path: this.logsDir });
    }
  }

  /**
   * 开始记录新的流程
   */
  startFlow(conversationId: string, userMessage: string): string {
    const flowId = uuidv4();
    
    this.currentFlow = {
      flowId,
      conversationId,
      timestamp: new Date().toISOString(),
      userMessage,
      startTime: new Date().toISOString(),
      nodes: [],
      routing: {
        fromIntent: {
          requiresPlan: false,
          requiresCognitivePlan: false,
          selectedPath: 'unknown'
        }
      },
      metadata: {}
    };
    
    this.nodeExecutions = [];
    
    return flowId;
  }

  /**
   * 开始记录节点执行
   */
  startNode(nodeName: string, input: Record<string, any>): void {
    if (!this.currentFlow) {
      logger.warn('No active flow to record node execution');
      return;
    }

    const execution: NodeExecution = {
      nodeName,
      startTime: new Date().toISOString(),
      endTime: '',
      duration: 0,
      input: { ...input },
      output: {}
    };

    this.nodeExecutions.push(execution);
  }

  /**
   * 结束记录节点执行
   */
  endNode(nodeName: string, output: Record<string, any>, error?: string): void {
    if (!this.currentFlow) {
      logger.warn('No active flow to record node execution');
      return;
    }

    const execution = this.nodeExecutions.find(
      e => e.nodeName === nodeName && !e.endTime
    );

    if (execution) {
      execution.endTime = new Date().toISOString();
      execution.duration = new Date(execution.endTime).getTime() - 
                          new Date(execution.startTime).getTime();
      execution.output = { ...output };
      if (error) {
        execution.error = error;
      }
    }
  }

  /**
   * 记录路由决策
   */
  recordRouting(requiresPlan: boolean, requiresCognitivePlan: boolean): void {
    if (!this.currentFlow) return;

    let selectedPath = 'direct';
    if (requiresCognitivePlan) {
      selectedPath = 'cognitivePlan';
    } else if (requiresPlan) {
      selectedPath = 'plan';
    }

    this.currentFlow.routing = {
      fromIntent: {
        requiresPlan,
        requiresCognitivePlan,
        selectedPath
      }
    };
  }

  /**
   * 添加元数据
   */
  addMetadata(key: string, value: any): void {
    if (!this.currentFlow) return;
    
    if (!this.currentFlow.metadata) {
      this.currentFlow.metadata = {};
    }
    
    (this.currentFlow.metadata as Record<string, any>)[key] = value;
  }

  /**
   * 结束流程并保存日志
   */
  async endFlow(finalResponse: string): Promise<void> {
    if (!this.currentFlow) {
      logger.warn('No active flow to end');
      return;
    }

    const endTime = new Date().toISOString();
    const totalDuration = new Date(endTime).getTime() - 
                         new Date(this.currentFlow.startTime!).getTime();

    const flowLog: FlowLog = {
      ...this.currentFlow,
      endTime,
      totalDuration,
      nodes: this.nodeExecutions,
      finalResponse
    } as FlowLog;

    await this.saveLog(flowLog);
    
    // 清理当前流程
    this.currentFlow = null;
    this.nodeExecutions = [];
  }

  /**
   * 保存流程日志
   */
  private async saveLog(flowLog: FlowLog): Promise<void> {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const fileName = `flow_${flowLog.conversationId}_${timestamp}.json`;
      const filePath = path.join(this.logsDir, fileName);

      // 格式化 JSON 输出
      const jsonContent = JSON.stringify(flowLog, null, 2);

      // 写入文件
      fs.writeFileSync(filePath, jsonContent, 'utf-8');

      logger.info('Flow log saved', {
        flowId: flowLog.flowId,
        conversationId: flowLog.conversationId,
        filePath,
        totalDuration: flowLog.totalDuration,
        nodesCount: flowLog.nodes.length
      });
    } catch (error: any) {
      logger.error('Failed to save flow log', {
        flowId: flowLog.flowId,
        error: error.message
      });
    }
  }

  /**
   * 读取流程日志
   */
  async readLog(fileName: string): Promise<FlowLog | null> {
    try {
      const filePath = path.join(this.logsDir, fileName);
      const content = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(content) as FlowLog;
    } catch (error: any) {
      logger.error('Failed to read flow log', {
        fileName,
        error: error.message
      });
      return null;
    }
  }

  /**
   * 获取所有日志文件列表
   */
  async listLogs(): Promise<string[]> {
    try {
      const files = fs.readdirSync(this.logsDir);
      return files.filter(file => file.startsWith('flow_') && file.endsWith('.json'));
    } catch (error: any) {
      logger.error('Failed to list flow logs', {
        error: error.message
      });
      return [];
    }
  }
}

// 导出单例实例
export default new FlowLogger();
