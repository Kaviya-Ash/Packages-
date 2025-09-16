// API Base URL (Update this to your backend URL)
const API_BASE_URL = 'http://localhost:5000/api';

// Toggle product descriptions
document.querySelectorAll('.product-btn').forEach(button => {
    button.addEventListener('click', () => {
        const targetId = button.getAttribute('data-target');
        const description = document.getElementById(targetId);
        description.classList.toggle('hidden');
    });
});

// Calculate Total Price
function calculateTotal() {
    let total = 0;
    const prices = {
        "bio-small": 25, "bio-medium": 45, "bio-large": 75,
        "paper-small": 10, "paper-medium": 15, "paper-large": 20,
        "container-small": 30, "container-medium": 50, "container-large": 80,
        "recycled-small": 15, "recycled-medium": 25, "recycled-large": 35
    };

    for (let key in prices) {
        const qty = parseInt(document.getElementById(key).value) || 0;
        if (qty < 0) {
            alert("Quantity cannot be negative.");
            return;
        }
        total += qty * prices[key];
    }

    document.getElementById("totalPrice").textContent = total;
}

// Payment Mode Handling
document.querySelectorAll('input[name="payment"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
        if (e.target.value === 'online') {
            document.getElementById('qrModal').style.display = 'flex';
        }
    });
});

function closeQRModal() {
    document.getElementById('qrModal').style.display = 'none';
}

// Handle Order Form Submission
document.getElementById("orderForm").addEventListener("submit", async function(event) {
    event.preventDefault();
    const total = document.getElementById('totalPrice').textContent;
    if (total === '0') {
        alert("Please add items to your order before submitting");
        return;
    }
    
    // Collect form data
    const formData = new FormData(this);
    const orderData = {
        name: formData.get('name'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        address: formData.get('address'),
        payment: formData.get('payment'),
        items: {
            'bio-small': parseInt(document.getElementById('bio-small').value) || 0,
            'bio-medium': parseInt(document.getElementById('bio-medium').value) || 0,
            'bio-large': parseInt(document.getElementById('bio-large').value) || 0,
            'paper-small': parseInt(document.getElementById('paper-small').value) || 0,
            'paper-medium': parseInt(document.getElementById('paper-medium').value) || 0,
            'paper-large': parseInt(document.getElementById('paper-large').value) || 0,
            'container-small': parseInt(document.getElementById('container-small').value) || 0,
            'container-medium': parseInt(document.getElementById('container-medium').value) || 0,
            'container-large': parseInt(document.getElementById('container-large').value) || 0,
            'recycled-small': parseInt(document.getElementById('recycled-small').value) || 0,
            'recycled-medium': parseInt(document.getElementById('recycled-medium').value) || 0,
            'recycled-large': parseInt(document.getElementById('recycled-large').value) || 0
        },
        total: parseInt(total)
    };
    
    try {
        // Send order to backend API
        const response = await fetch(`${API_BASE_URL}/orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderData)
        });
        
        if (response.ok) {
            const result = await response.json();
            alert(`Order placed successfully!\nOrder ID: ${result.orderId}\nTotal Amount: ₹${total}`);
            this.reset();
            document.getElementById('totalPrice').textContent = '0';
        } else {
            throw new Error('Failed to submit order');
        }
    } catch (error) {
        console.error('Error:', error);
        alert("There was an error submitting your order. Please try again.");
    }
});

// Handle Reviews
document.getElementById("reviewForm").addEventListener("submit", async function(event) {
    event.preventDefault();
    const comment = document.getElementById("comment").value;
    const rating = document.getElementById("rating").value;
    
    const reviewData = {
        comment,
        rating: parseInt(rating)
    };
    
    try {
        // Send review to backend API
        const response = await fetch(`${API_BASE_URL}/reviews`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(reviewData)
        });
        
        if (response.ok) {
            const newReview = await response.json();
            
            // Add review to UI
            const review = document.createElement("div");
            review.innerHTML = `<strong>Rating: ${'★'.repeat(newReview.rating)}${'☆'.repeat(5 - newReview.rating)}</strong><br>${newReview.comment}<br><small>Posted on: ${new Date(newReview.date).toLocaleDateString()}</small>`;
            document.getElementById("reviewsContainer").prepend(review);
            
            this.reset();
        } else {
            throw new Error('Failed to submit review');
        }
    } catch (error) {
        console.error('Error:', error);
        alert("There was an error submitting your review. Please try again.");
    }
});

// Load reviews on page load
document.addEventListener('DOMContentLoaded', async () => {
    // Initialize descriptions as hidden
    document.querySelectorAll('.description').forEach(desc => {
        desc.classList.add('hidden');
    });
    
    // Load reviews from backend
    try {
        const response = await fetch(`${API_BASE_URL}/reviews`);
        if (response.ok) {
            const reviews = await response.json();
            const reviewsContainer = document.getElementById("reviewsContainer");
            
            reviews.forEach(review => {
                const reviewElement = document.createElement("div");
                reviewElement.innerHTML = `<strong>Rating: ${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}</strong><br>${review.comment}<br><small>Posted on: ${new Date(review.date).toLocaleDateString()}</small>`;
                reviewsContainer.appendChild(reviewElement);
            });
        }
    } catch (error) {
        console.error('Error loading reviews:', error);
    }
    
    // Set up event listeners
    document.getElementById('calculateBtn').addEventListener('click', calculateTotal);
    document.getElementById('closeQRModal').addEventListener('click', closeQRModal);
});