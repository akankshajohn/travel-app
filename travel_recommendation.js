// travel_recommendation.js

// --- Global Variables ---
const JSON_FILE_PATH = 'travel_recommendation_api.json'; 
let travelData = null; 

// Get references to DOM elements
const searchButton = document.getElementById('search-btn');
const searchInput = document.getElementById('search-input');
const resetButton = document.getElementById('reset-btn');
const mainContent = document.querySelector('main'); 


// --- Task 6: Data Fetching Logic ---

function fetchTravelData() {
    fetch(JSON_FILE_PATH)
        .then(response => {
            if (!response.ok) {
                console.error(`Error: Could not load JSON file. Status: ${response.status}.`);
                throw new Error(`Failed to load data from ${JSON_FILE_PATH}`); 
            }
            return response.json();
        })
        .then(data => {
            travelData = data; 
            console.log('--- Travel Recommendation Data Fetched Successfully ---');
        })
        .catch(error => {
            console.error('Fetch operation failed:', error.message);
        });
}


// --- Task 10 Helper: Time Zone Mapping ---
function getPlaceTimezone(placeName) {
    // Basic mapping for Task 10
    if (placeName.includes('Sydney')) return 'Australia/Sydney';
    if (placeName.includes('Melbourne')) return 'Australia/Melbourne';
    if (placeName.includes('Tokyo')) return 'Asia/Tokyo';
    if (placeName.includes('Kyoto')) return 'Asia/Tokyo';
    if (placeName.includes('Rio de Janeiro')) return 'America/Sao_Paulo';
    if (placeName.includes('São Paulo')) return 'America/Sao_Paulo';
    if (placeName.includes('Angkor Wat')) return 'Asia/Phnom_Penh';
    if (placeName.includes('Taj Mahal')) return 'Asia/Kolkata';
    if (placeName.includes('Bora Bora')) return 'Pacific/Tahiti';
    if (placeName.includes('Copacabana')) return 'America/Sao_Paulo';
    return 'UTC'; // Default if not found
}


// --- Task 8 & 10: Result Display Helper Function ---

function renderResults(results) {
    // 1. Remove any previously displayed results container
    let existingContainer = document.querySelector('.recommendation-results');
    if (existingContainer) {
        existingContainer.remove();
    }
    
    // 2. Create the new container to display results
    const resultsContainer = document.createElement('div');
    resultsContainer.className = 'recommendation-results';

    if (results.length === 0) {
        resultsContainer.innerHTML = '<p style="color: white; padding: 10px; text-align: center;">No recommendations found. Try "beach", "temple", or "country".</p>';
    } else {
        // Display a maximum of two results as per the task image example
        const placesToDisplay = results.slice(0, 2); 
        
        placesToDisplay.forEach(place => {
            const title = place.name;
            const description = place.description;
            const imageUrl = place.imageUrl;
            
            // --- TASK 10: Calculate Local Time ---
            const timeZoneID = getPlaceTimezone(title);
            const timeOptions = { 
                timeZone: timeZoneID, 
                hour12: true, 
                hour: 'numeric', 
                minute: 'numeric', 
                second: 'numeric' 
            };
            const currentTime = new Date().toLocaleTimeString('en-US', timeOptions);
            // -------------------------------------

            const card = document.createElement('div');
            card.className = 'result-card';
            card.innerHTML = `
                <img src="${imageUrl}" alt="${title}">
                <div style="padding: 5px 0;">
                    <h3>${title}</h3>
                    <p>${description}</p>
                    <p style="font-weight: bold; color: #4CAF50; margin: 10px 0;">Local Time: ${currentTime} (${timeZoneID})</p> 
                    <button class="book-now-btn" style="padding: 8px 15px; font-size: 0.9em;">Book Now</button>
                </div>
            `;
            resultsContainer.appendChild(card);
        });
    }

    // Append the results container directly to the main element
    mainContent.appendChild(resultsContainer);
}


// --- Task 7 & 8: Keyword Search Logic ---

function handleSearch() {
    if (!travelData) {
        console.warn('Data not yet loaded. Please wait and try again.');
        return;
    }

    const keyword = searchInput.value.trim().toLowerCase();
    
    // If search is empty, just clear results and return
    if (keyword === '') {
        renderResults([]); 
        return;
    }

    let results = [];

    // Helper function for robust keyword matching (e.g., beach/beaches)
    function matchesKeyword(base, input) {
        const plural = base + 's';
        return input === base || input === plural;
    }

    // Determine which data section to search
    if (matchesKeyword('beach', keyword)) {
        results = results.concat(travelData.beaches);
    } else if (matchesKeyword('temple', keyword)) {
        results = results.concat(travelData.temples);
    } else if (matchesKeyword('country', keyword)) {
        // Collect cities from all countries
        travelData.countries.forEach(country => {
            results = results.concat(country.cities);
        });
    } else {
        // Fallback for general city/place names
        travelData.countries.forEach(country => {
            country.cities.forEach(city => {
                if (city.name.toLowerCase().includes(keyword)) {
                    results.push(city);
                }
            });
        });
    }

    // Display the results
    renderResults(results);
}


// --- Task 9: Clear Button Logic ---

function handleReset() {
    searchInput.value = ''; // Clear the input field

    // 1. Remove the results sidebar
    let existingContainer = document.querySelector('.recommendation-results');
    if (existingContainer) {
        existingContainer.remove();
    }
    
    // 2. Refresh the page to restore the original Hero content
    window.location.reload(); 
}

// --- Event Listeners ---
searchButton.addEventListener('click', handleSearch);
resetButton.addEventListener('click', handleReset);


// --- Initial Load ---
document.addEventListener('DOMContentLoaded', fetchTravelData);