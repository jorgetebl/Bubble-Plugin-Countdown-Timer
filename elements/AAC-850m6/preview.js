function(instance, properties) {
    const container = document.createElement('div');
    const style = properties.style || 'boxed';
    const numberColor = properties.number_color || '#111827';
    const labelColor = properties.label_color || '#6b7280';
    const boxColor = properties.box_color || '#f3f4f6';
    const labels = (properties.labels || 'Days,Hours,Minutes,Seconds').split(',');

    container.style.cssText = `
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 16px;
    `;

    const units = [
        { value: '07', label: labels[0] || 'Days' },
        { value: '12', label: labels[1] || 'Hours' },
        { value: '45', label: labels[2] || 'Minutes' },
        { value: '30', label: labels[3] || 'Seconds' }
    ];

    const showUnits = [
        properties.show_days !== false,
        properties.show_hours !== false,
        properties.show_minutes !== false,
        properties.show_seconds !== false
    ];

    units.forEach((unit, i) => {
        if (!showUnits[i]) return;

        const el = document.createElement('div');
        
        if (style === 'boxed') {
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
                <span style="font-size: 32px; font-weight: 700; color: ${numberColor};">${unit.value}</span>
                <span style="font-size: 11px; color: ${labelColor}; text-transform: uppercase;">${unit.label}</span>
            `;
        } else {
            el.style.cssText = `display: flex; flex-direction: column; align-items: center;`;
            el.innerHTML = `
                <span style="font-size: 28px; font-weight: 600; color: ${numberColor};">${unit.value}</span>
                <span style="font-size: 10px; color: ${labelColor}; text-transform: uppercase;">${unit.label}</span>
            `;
        }

        container.appendChild(el);
    });

    instance.canvas.append(container);
}



