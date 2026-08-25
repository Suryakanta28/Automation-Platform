import { inMemoryStore, isDbConnected } from '../config/db.js';
import { Notification } from '../models/Notification.js';

export const notificationService = {
  async createNotification(owner, payload) {
    const { workflowId = null, executionId = null, type = 'info', title, message, metadata = {} } = payload;

    if (isDbConnected()) {
      return await Notification.create({
        owner,
        workflowId,
        executionId,
        type,
        title,
        message,
        metadata,
      });
    }

    const newNotif = {
      _id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      owner,
      workflowId,
      executionId,
      type,
      title,
      message,
      isRead: false,
      metadata,
      createdAt: new Date().toISOString(),
    };

    inMemoryStore.notifications.unshift(newNotif);
    return newNotif;
  },

  async listNotifications(owner, options = {}) {
    const { limit = 50 } = options;

    if (isDbConnected()) {
      return await Notification.find({ owner }).sort({ createdAt: -1 }).limit(limit);
    }

    return inMemoryStore.notifications
      .filter((n) => n.owner === owner || n.owner === 'default_operator')
      .slice(0, limit);
  },

  async markAsRead(owner, id) {
    if (isDbConnected()) {
      return await Notification.findOneAndUpdate({ _id: id, owner }, { isRead: true }, { new: true });
    }

    const item = inMemoryStore.notifications.find((n) => (n._id === id || n.id === id) && (n.owner === owner || n.owner === 'default_operator'));
    if (item) {
      item.isRead = true;
    }
    return item;
  },

  async markAllAsRead(owner) {
    if (isDbConnected()) {
      await Notification.updateMany({ owner, isRead: false }, { isRead: true });
      return { success: true };
    }

    inMemoryStore.notifications.forEach((n) => {
      if (n.owner === owner || n.owner === 'default_operator') {
        n.isRead = true;
      }
    });
    return { success: true };
  },

  async clearNotifications(owner) {
    if (isDbConnected()) {
      await Notification.deleteMany({ owner });
      return { success: true };
    }

    inMemoryStore.notifications = inMemoryStore.notifications.filter((n) => n.owner !== owner && n.owner !== 'default_operator');
    return { success: true };
  },
};

export default notificationService;
