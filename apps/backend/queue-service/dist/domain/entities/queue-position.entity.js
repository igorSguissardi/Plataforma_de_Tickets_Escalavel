"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueuePosition = void 0;
class QueuePosition {
    userId;
    eventId;
    entryTime;
    position;
    constructor(props) {
        Object.assign(this, props);
    }
    static create(data) {
        return new QueuePosition({
            ...data,
            entryTime: Date.now()
        });
    }
}
exports.QueuePosition = QueuePosition;
//# sourceMappingURL=queue-position.entity.js.map