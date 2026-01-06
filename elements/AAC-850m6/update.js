function(instance, properties, context) {
    const prevTarget = instance.data.targetDate;
    
    instance.data.targetDate = properties.target_date;
    instance.data.style = properties.style || 'boxed';
    instance.data.showDays = properties.show_days !== false;
    instance.data.showHours = properties.show_hours !== false;
    instance.data.showMinutes = properties.show_minutes !== false;
    instance.data.showSeconds = properties.show_seconds !== false;
    instance.data.numberColor = properties.number_color || '#111827';
    instance.data.labelColor = properties.label_color || '#6b7280';
    instance.data.boxColor = properties.box_color || '#f3f4f6';
    instance.data.expiredMessage = properties.expired_message || "Time's up!";
    instance.data.labels = properties.labels || 'Days,Hours,Minutes,Seconds';

    // Start or restart countdown if target changed
    if (instance.data.targetDate) {
        if (prevTarget !== instance.data.targetDate) {
            instance.data.hasExpired = false;
        }
        startCountdown(instance);
    }
}

function startCountdown(instance) {
    if (instance.data.interval) {
        clearInterval(instance.data.interval);
    }

    function updateCountdown() {
        const targetDate = instance.data.targetDate;
        if (!targetDate) return;

        const now = new Date().getTime();
        const target = new Date(targetDate).getTime();
        const diff = target - now;

        if (diff <= 0) {
            if (!instance.data.hasExpired) {
                instance.data.hasExpired = true;
                instance.publishState('is_expired', true);
                instance.publishState('days_left', 0);
                instance.publishState('hours_left', 0);
                instance.publishState('minutes_left', 0);
                instance.publishState('seconds_left', 0);
                instance.publishState('total_seconds_left', 0);
                instance.triggerEvent('on_expires');
                showExpiredMessage(instance);
            }
            return;
        }

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        instance.publishState('days_left', days);
        instance.publishState('hours_left', hours);
        instance.publishState('minutes_left', minutes);
        instance.publishState('seconds_left', seconds);
        instance.publishState('total_seconds_left', Math.floor(diff / 1000));
        instance.publishState('is_expired', false);
        instance.triggerEvent('on_tick');

        renderCountdown(instance, days, hours, minutes, seconds);
    }

    updateCountdown();
    instance.data.interval = setInterval(updateCountdown, 1000);
}

function renderCountdown(instance, days, hours, minutes, seconds) {
    const container = instance.data.container;
    const style = instance.data.style || 'boxed';
    const showDays = instance.data.showDays !== false;
    const showHours = instance.data.showHours !== false;
    const showMinutes = instance.data.showMinutes !== false;
    const showSeconds = instance.data.showSeconds !== false;
    const numberColor = instance.data.numberColor || '#111827';
    const labelColor = instance.data.labelColor || '#6b7280';
    const boxColor = instance.data.boxColor || '#f3f4f6';
    const labels = (instance.data.labels || 'Days,Hours,Minutes,Seconds').split(',');

    container.innerHTML = '';

    const units = [];
    if (showDays) units.push({ value: days, label: labels[0] || 'Days' });
    if (showHours) units.push({ value: hours, label: labels[1] || 'Hours' });
    if (showMinutes) units.push({ value: minutes, label: labels[2] || 'Minutes' });
    if (showSeconds) units.push({ value: seconds, label: labels[3] || 'Seconds' });

    units.forEach((unit, index) => {
        const unitEl = createUnitElement(unit, style, numberColor, labelColor, boxColor);
        container.appendChild(unitEl);
    });
}

function createUnitElement(unit, style, numberColor, labelColor, boxColor) {
    const el = document.createElement('div');
    el.className = 'countdown-unit';
    const valueStr = String(unit.value).padStart(2, '0');

    switch(style) {
        case 'boxed':
            el.style.cssText = `display: flex; flex-direction: column; align-items: center; background: ${boxColor}; padding: 12px 16px; border-radius: 8px; min-width: 70px;`;
            el.innerHTML = `<span style="font-size: 32px; font-weight: 700; color: ${numberColor}; font-variant-numeric: tabular-nums;">${valueStr}</span><span style="font-size: 11px; color: ${labelColor}; text-transform: uppercase; letter-spacing: 0.5px; margin-top: 4px;">${unit.label}</span>`;
            break;
        case 'minimal':
            el.style.cssText = `display: flex; flex-direction: column; align-items: center;`;
            el.innerHTML = `<span style="font-size: 28px; font-weight: 600; color: ${numberColor}; font-variant-numeric: tabular-nums;">${valueStr}</span><span style="font-size: 10px; color: ${labelColor}; text-transform: uppercase;">${unit.label}</span>`;
            break;
        case 'flip':
            el.style.cssText = `display: flex; flex-direction: column; align-items: center;`;
            el.innerHTML = `<div style="background: linear-gradient(180deg, #1f2937 0%, #111827 50%, #1f2937 50%, #374151 100%); color: white; padding: 10px 14px; border-radius: 6px; font-size: 36px; font-weight: 700; font-variant-numeric: tabular-nums; box-shadow: 0 4px 6px rgba(0,0,0,0.3);">${valueStr}</div><span style="font-size: 10px; color: ${labelColor}; text-transform: uppercase; margin-top: 8px;">${unit.label}</span>`;
            break;
        default:
            el.style.cssText = `display: flex; flex-direction: column; align-items: center; background: ${boxColor}; padding: 12px 16px; border-radius: 8px; min-width: 70px;`;
            el.innerHTML = `<span style="font-size: 32px; font-weight: 700; color: ${numberColor};">${valueStr}</span><span style="font-size: 11px; color: ${labelColor}; text-transform: uppercase;">${unit.label}</span>`;
    }
    return el;
}

function showExpiredMessage(instance) {
    const container = instance.data.container;
    const message = instance.data.expiredMessage || "Time's up!";
    const numberColor = instance.data.numberColor || '#111827';
    container.innerHTML = `<div style="font-size: 24px; font-weight: 700; color: ${numberColor}; text-align: center;">${message}</div>`;
}



