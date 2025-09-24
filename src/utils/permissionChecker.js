const { PermissionFlagsBits } = require('discord.js');

class PermissionChecker {
    static hasPermission(member, permission) {
        return member.permissions.has(permission);
    }
    
    static hasAnyPermission(member, permissions) {
        return permissions.some(permission => member.permissions.has(permission));
    }
    
    static hasAllPermissions(member, permissions) {
        return permissions.every(permission => member.permissions.has(permission));
    }
    
    static isAdmin(member) {
        return member.permissions.has(PermissionFlagsBits.Administrator);
    }
    
    static isModerator(member) {
        const modPermissions = [
            PermissionFlagsBits.ManageMessages,
            PermissionFlagsBits.ManageMembers,
            PermissionFlagsBits.ModerateMembers,
            PermissionFlagsBits.ManageChannels
        ];
        return this.hasAnyPermission(member, modPermissions) || this.isAdmin(member);
    }
    
    static canManageRoles(member) {
        return member.permissions.has(PermissionFlagsBits.ManageRoles);
    }
    
    static canKickMembers(member) {
        return member.permissions.has(PermissionFlagsBits.KickMembers);
    }
    
    static canBanMembers(member) {
        return member.permissions.has(PermissionFlagsBits.BanMembers);
    }
    
    static canManageChannels(member) {
        return member.permissions.has(PermissionFlagsBits.ManageChannels);
    }
    
    static canManageGuild(member) {
        return member.permissions.has(PermissionFlagsBits.ManageGuild);
    }
    
    static getBotPermissions(guild) {
        return guild.members.me.permissions;
    }
    
    static checkBotPermissions(guild, requiredPermissions) {
        const botPermissions = this.getBotPermissions(guild);
        const missingPermissions = [];
        
        for (const permission of requiredPermissions) {
            if (!botPermissions.has(permission)) {
                missingPermissions.push(permission);
            }
        }
        
        return {
            hasAll: missingPermissions.length === 0,
            missing: missingPermissions
        };
    }
}

module.exports = { PermissionChecker };

