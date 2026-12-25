// When each holiday is. index.html uses it for the holiday intro animations.
const EVENTS = {
    easter: { period: { start: '04-01', end: '04-15' } },
    summer: { period: { start: '06-15', end: '07-15' } },
    backToSchool: { period: { start: '08-15', end: '09-09' } },
    halloween: { period: { start: '10-25', end: '10-31' } },
    christmas: { period: { start: '12-15', end: '12-25' } },
    spring: { period: { start: '03-20', end: '03-31' } },
    thanksgiving: { period: { start: '11-20', end: '11-30' } },
    newyear: { period: { start: '12-26', end: '01-05' } },
    chinesenewyear: { period: { start: '01-15', end: '02-15' } },
    birthday: { period: { start: '09-10', end: '09-10' } }
};

// Date-based holiday checking utility functions
function isHolidayActive(holidayId) {
    const event = EVENTS[holidayId];
    if (!event || !event.period) return false;
    
    const today = new Date();
    const currentMonth = today.getMonth() + 1; // getMonth() returns 0-11, we need 1-12
    const currentDay = today.getDate();
    
    const startParts = event.period.start.split('-');
    const endParts = event.period.end.split('-');
    
    const startMonth = parseInt(startParts[0]);
    const startDay = parseInt(startParts[1]);
    const endMonth = parseInt(endParts[0]);
    const endDay = parseInt(endParts[1]);
    
    // Handle events that span across year boundary (like New Year)
    if (startMonth > endMonth) {
        // Event spans December to January
        return (currentMonth === startMonth && currentDay >= startDay) ||
               (currentMonth === endMonth && currentDay <= endDay) ||
               (currentMonth > startMonth || currentMonth < endMonth);
    } else {
        // Regular event within same year
        if (currentMonth === startMonth && currentMonth === endMonth) {
            return currentDay >= startDay && currentDay <= endDay;
        } else if (currentMonth === startMonth) {
            return currentDay >= startDay;
        } else if (currentMonth === endMonth) {
            return currentDay <= endDay;
        } else {
            return currentMonth > startMonth && currentMonth < endMonth;
        }
    }
}
