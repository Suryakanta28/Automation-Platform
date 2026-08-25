import { notificationService } from '../services/notificationService.js';

export const notificationController = {
  async listNotifications(req, res, next) {
    try {
      const { limit } = req.query;
      const notifications = await notificationService.listNotifications(req.user.id, {
        limit: limit ? Number(limit) : 50,
      });
      return res.json({ notifications });
    } catch (err) {
      next(err);
    }
  },

  async markRead(req, res, next) {
    try {
      const updated = await notificationService.markAsRead(req.user.id, req.params.id);
      return res.json({ success: true, notification: updated });
    } catch (err) {
      next(err);
    }
  },

  async markAllRead(req, res, next) {
    try {
      const result = await notificationService.markAllAsRead(req.user.id);
      return res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async clearNotifications(req, res, next) {
    try {
      const result = await notificationService.clearNotifications(req.user.id);
      return res.json(result);
    } catch (err) {
      next(err);
    }
  },
};

export default notificationController;
