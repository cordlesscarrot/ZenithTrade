
import { SocketMessage } from '../types';

/**
 * MockMarketSocket simulates a real-world WebSocket terminal.
 * In a production app, this would be replaced by a standard WebSocket URL:
 * const socket = new WebSocket('wss://api.zenithtrade.com/v1/market');
 */
export class MockMarketSocket extends EventTarget {
  private intervalId: number | null = null;
  public readyState: number = 0; // 0: CONNECTING, 1: OPEN, 2: CLOSING, 3: CLOSED

  constructor() {
    super();
    this.connect();
  }

  private connect() {
    this.readyState = 0;
    // Simulate connection delay
    setTimeout(() => {
      this.readyState = 1;
      this.dispatchEvent(new Event('open'));
      this.startStreaming();
    }, 1500);
  }

  private startStreaming() {
    this.intervalId = window.setInterval(() => {
      if (this.readyState !== 1) return;

      // 1. Simulate Stock Batch Update
      const stockIds = ['1', '2', '3', '4', '5', '6', '7'];
      const stockUpdates = stockIds.map(id => {
        const volatility = 0.0012;
        const drift = (Math.random() - 0.49) * volatility; // Slight upward drift
        const now = new Date();
        return {
          id,
          price: drift, // Sending delta/factor in mock, or we can send absolute
          time: now.toLocaleTimeString([], { hour12: false })
        };
      });

      const stockMsg: SocketMessage = {
        type: 'STOCK_UPDATE',
        data: stockUpdates.map(u => ({
          id: u.id,
          price: 0, // App will calculate based on volatility factor in its reducer
          change: 0,
          changePercent: 0,
          time: u.time,
          deltaFactor: (Math.random() - 0.49) * 0.002 // Custom logic for mock
        })) as any
      };

      this.dispatchEvent(new MessageEvent('message', {
        data: JSON.stringify(stockMsg)
      }));

      // 2. Simulate Gold Update (less frequent)
      if (Math.random() > 0.7) {
        const goldMsg: SocketMessage = {
          type: 'GOLD_UPDATE',
          data: {
            karat24: (Math.random() - 0.5) * 4, // delta
            karat22: (Math.random() - 0.5) * 3  // delta
          }
        };
        this.dispatchEvent(new MessageEvent('message', {
          data: JSON.stringify(goldMsg)
        }));
      }
    }, 2000);
  }

  public close() {
    if (this.intervalId) clearInterval(this.intervalId);
    this.readyState = 3;
    this.dispatchEvent(new Event('close'));
  }

  public send(data: string) {
    console.debug('Socket received outgoing:', data);
  }
}

export const marketSocket = new MockMarketSocket();
