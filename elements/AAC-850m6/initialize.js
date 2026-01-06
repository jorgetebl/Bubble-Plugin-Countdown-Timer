function(instance, context) {
    if (!instance || !instance.canvas) {
        console.error('Countdown Timer: Invalid instance or canvas');
        return;
    }

    if (!instance.data) {
        instance.data = {};
    }

    // Create container
    const container = document.createElement('div');
    container.className = 'countdown-container';
    container.style.cssText = `
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 16px;
    `;

    instance.canvas.append(container);
    instance.data.container = container;
    instance.data.hasExpired = false;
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
                
                // Show expired message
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

        if (index < units.length - 1 && style !== 'minimal') {
            const separator = document.createElement('span');
            separator.textContent = ':';
            separator.style.cssText = `
                font-size: 32px;
                font-weight: 700;
                color: ${numberColor};
                margin: 0 4px;
            `;
            if (style === 'boxed') separator.style.display = 'none';
            container.appendChild(separator);
        }
    });
}

function createUnitElement(unit, style, numberColor, labelColor, boxColor) {
    const el = document.createElement('div');
    el.className = 'countdown-unit';

    const valueStr = String(unit.value).padStart(2, '0');

    switch(style) {
        case 'boxed':
            el.style.cssText = `
                display: flex;
                flex-direction: column;
                align-items: center;
                background: ${boxColor};
                padding: 12px 16px;
                border-radius: 8px;
                min-width: 70px;
            `;
            el.innerHTML = `
                <span style="font-size: 32px; font-weight: 700; color: ${numberColor}; font-variant-numeric: tabular-nums;">${valueStr}</span>
                <span style="font-size: 11px; color: ${labelColor}; text-transform: uppercase; letter-spacing: 0.5px; margin-top: 4px;">${unit.label}</span>
            `;
            break;

        case 'minimal':
            el.style.cssText = `
                display: flex;
                flex-direction: column;
                align-items: center;
            `;
            el.innerHTML = `
                <span style="font-size: 28px; font-weight: 600; color: ${numberColor}; font-variant-numeric: tabular-nums;">${valueStr}</span>
                <span style="font-size: 10px; color: ${labelColor}; text-transform: uppercase;">${unit.label}</span>
            `;
            break;

        case 'flip':
            el.style.cssText = `
                display: flex;
                flex-direction: column;
                align-items: center;
            `;
            el.innerHTML = `
                <div style="
                    background: linear-gradient(180deg, #1f2937 0%, #111827 50%, #1f2937 50%, #374151 100%);
                    color: white;
                    padding: 10px 14px;
                    border-radius: 6px;
                    font-size: 36px;
                    font-weight: 700;
                    font-variant-numeric: tabular-nums;
                    box-shadow: 0 4px 6px rgba(0,0,0,0.3);
                    position: relative;
                ">${valueStr}</div>
                <span style="font-size: 10px; color: ${labelColor}; text-transform: uppercase; margin-top: 8px;">${unit.label}</span>
            `;
            break;

        case 'circular':
            const progress = (unit.label.toLowerCase().includes('day') ? unit.value / 365 :
                            unit.label.toLowerCase().includes('hour') ? unit.value / 24 :
                            unit.value / 60) * 100;
            el.style.cssText = `
                display: flex;
                flex-direction: column;
                align-items: center;
            `;
            el.innerHTML = `
                <div style="
                    width: 60px;
                    height: 60px;
                    border-radius: 50%;
                    background: conic-gradient(${numberColor} ${progress}%, ${boxColor} ${progress}%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    position: relative;
                ">
                    <div style="
                        width: 50px;
                        height: 50px;
                        border-radius: 50%;
                        background: white;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 18px;
                        font-weight: 700;
                        color: ${numberColor};
                    ">${valueStr}</div>
                </div>
                <span style="font-size: 10px; color: ${labelColor}; text-transform: uppercase; margin-top: 6px;">${unit.label}</span>
            `;
            break;

        default:
            el.innerHTML = `<span style="font-size: 32px; font-weight: 700; color: ${numberColor};">${valueStr}</span>`;
    }

    return el;
}

function showExpiredMessage(instance) {
    const container = instance.data.container;
    const message = instance.data.expiredMessage || "Time's up!";
    const numberColor = instance.data.numberColor || '#111827';

    container.innerHTML = `
        <div style="
            font-size: 24px;
            font-weight: 700;
            color: ${numberColor};
            text-align: center;
        ">${message}</div>
    `;
}



