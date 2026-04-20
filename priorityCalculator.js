function calculatePriority(vitals) {
    const { heart_rate, oxygen_level, blood_pressure_sys, blood_pressure_dia } = vitals;

    // High (Red) - Critical condition requiring immediate attention
    if (
        oxygen_level < 90 || 
        heart_rate > 120 || heart_rate < 50 ||
        blood_pressure_sys > 180 || blood_pressure_dia > 120
    ) {
        return 'High';
    }

    // Medium (Orange) - Moderate condition requiring timely care
    if (
        (oxygen_level >= 90 && oxygen_level <= 94) ||
        (heart_rate >= 100 && heart_rate <= 120) ||
        (blood_pressure_sys >= 140 && blood_pressure_sys <= 180) ||
        (blood_pressure_dia >= 90 && blood_pressure_dia <= 120)
    ) {
        return 'Medium';
    }

    // Low (Green) - Stable and can wait
    return 'Low';
}

module.exports = calculatePriority;
