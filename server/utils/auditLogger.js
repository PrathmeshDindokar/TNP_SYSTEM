const pool = require('../config/database');

/**
 * Log an action to the audit_logs table
 * @param {string} tableName - Name of the table being modified
 * @param {number} recordId - ID of the record being modified
 * @param {string} action - INSERT, UPDATE, or DELETE
 * @param {string|null} fieldName - Name of the field being changed (for UPDATE)
 * @param {string|null} oldValue - Previous value (for UPDATE)
 * @param {string|null} newValue - New value (for UPDATE/INSERT)
 * @param {number} userId - ID of the user making the change
 * @param {string} username - Username of the user making the change
 */
const logAudit = async (tableName, recordId, action, fieldName, oldValue, newValue, userId, username) => {
    try {
        await pool.query(
            `INSERT INTO audit_logs (table_name, record_id, action, field_name, old_value, new_value, edited_by, edited_by_username)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [tableName, recordId, action, fieldName, oldValue, newValue, userId, username]
        );
    } catch (error) {
        console.error('Error logging audit:', error);
        // Don't throw - audit log failure shouldn't break the main operation
    }
};

/**
 * Log multiple field changes for an UPDATE operation
 */
const logMultipleFieldUpdates = async (tableName, recordId, changes, userId, username) => {
    const promises = Object.entries(changes).map(([fieldName, { oldValue, newValue }]) => {
        return logAudit(tableName, recordId, 'UPDATE', fieldName, oldValue, newValue, userId, username);
    });
    
    try {
        await Promise.all(promises);
    } catch (error) {
        console.error('Error logging multiple field updates:', error);
    }
};

module.exports = { logAudit, logMultipleFieldUpdates };
