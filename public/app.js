const API_URL = 'http://localhost:3000/api/patients';

document.addEventListener('DOMContentLoaded', () => {
    fetchPatients();

    document.getElementById('patientForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const patientData = {
            name: document.getElementById('name').value,
            age: parseInt(document.getElementById('age').value),
            symptoms: document.getElementById('symptoms').value,
            heart_rate: parseInt(document.getElementById('heart_rate').value),
            oxygen_level: parseInt(document.getElementById('oxygen_level').value),
            blood_pressure_sys: parseInt(document.getElementById('blood_pressure_sys').value),
            blood_pressure_dia: parseInt(document.getElementById('blood_pressure_dia').value)
        };

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(patientData)
            });

            if (response.ok) {
                document.getElementById('patientForm').reset();
                fetchPatients(); // Reload queue after adding
            } else {
                alert('Failed to add patient.');
            }
        } catch (error) {
            console.error('Error adding patient:', error);
            alert('Cannot connect to the server. Please ensure the backend is running.');
        }
    });
});

// Fetch patients from the Node/MySQL Backend
async function fetchPatients() {
    try {
        const response = await fetch(API_URL);
        const patients = await response.json();
        renderQueue(patients);
    } catch (error) {
        console.error('Error fetching patients:', error);
        document.getElementById('queueList').innerHTML = `
            <div class="empty-state" style="color: #ef4444;">
                Unable to connect to backend server at ${API_URL}. <br><br>
                Please ensure you have built and started the Node.js backend.
            </div>`;
    }
}

// Dynamically render the patient cards onto the DOM
function renderQueue(patients) {
    const queueList = document.getElementById('queueList');
    queueList.innerHTML = '';

    if (!patients || patients.length === 0) {
        queueList.innerHTML = '<div class="empty-state">No patients currently in queue.</div>';
        return;
    }

    patients.forEach(patient => {
        const card = document.createElement('div');
        card.className = `patient-card priority-${patient.priority_level}`; // Assigns styling based on High/Medium/Low
        
        // Format arrival time nicely
        const arrivalInfo = patient.arrival_time ? new Date(patient.arrival_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'Just now';

        card.innerHTML = `
            <div class="patient-info">
                <h3>${patient.name} <span style="font-size: 0.8rem; color: var(--text-muted);">(${patient.age}y)</span></h3>
                <div class="patient-meta">Symptoms: ${patient.symptoms}</div>
                <div class="patient-meta">Waiting since: ${arrivalInfo}</div>
                <div class="vitals-badges">
                    <span class="badge">O2: ${patient.oxygen_level}%</span>
                    <span class="badge">HR: ${patient.heart_rate} bpm</span>
                    <span class="badge">BP: ${patient.blood_pressure_sys}/${patient.blood_pressure_dia}</span>
                </div>
            </div>
            <div class="card-actions">
                <select class="status-select" onchange="updateStatus(${patient.id}, this.value)">
                    <option value="Waiting" ${patient.status === 'Waiting' ? 'selected' : ''}>Waiting</option>
                    <option value="In Treatment" ${patient.status === 'In Treatment' ? 'selected' : ''}>In Treatment</option>
                    <option value="Completed" ${patient.status === 'Completed' ? 'selected' : ''}>Completed</option>
                </select>
                <button class="btn-delete" onclick="deletePatient(${patient.id})">Remove</button>
            </div>
        `;
        queueList.appendChild(card);
    });
}

// Update patient status -> PUT request
window.updateStatus = async function(id, status) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        
        if (response.ok) {
            fetchPatients();
        }
    } catch (error) {
        console.error('Error updating status:', error);
    }
}

// Delete patient record -> DELETE request
window.deletePatient = async function(id) {
    if(!confirm("Are you sure you want to remove this record?")) return;
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            fetchPatients();
        }
    } catch (error) {
        console.error('Error deleting patient:', error);
    }
}
