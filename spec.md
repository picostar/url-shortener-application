# URL Shortener Application

## Overview
A simple URL shortener service that allows users to convert long URLs into short, manageable links and redirects users from short URLs back to their original destinations. The application tracks click analytics for each shortened URL and generates QR codes for easy sharing.

## Core Functionality

### URL Shortening
- Accept a long URL as input
- Generate a unique short code for the URL
- Return the shortened URL to the user
- Generate and display a QR code for the shortened URL immediately after creation
- Store the mapping between short codes and original URLs in the backend immediately upon creation
- Initialize click count to zero for newly created URLs
- Ensure newly created mappings are immediately available for redirection

### URL Redirection
- Accept requests to shortened URLs via direct navigation (e.g., /2, /abc123)
- Look up the original URL using the short code from backend storage
- Increment the click count for the accessed short code
- Redirect the user to the original long URL
- Handle cases where short codes don't exist with appropriate error messages

### URL Listing
- Provide access to all stored URL mappings with click analytics
- Return all short codes, their corresponding original URLs, and click counts in JSON format
- Allow retrieval of the complete list of stored mappings with analytics data

## Backend Requirements

### Data Storage
- Store URL mappings with short codes as keys and original URLs as values
- Store click count for each short code, tracking the number of times it has been accessed
- Persist all URL mappings and click analytics permanently and ensure immediate availability after creation
- Guarantee that saved mappings can be retrieved immediately without delay

### API Endpoints
- Endpoint to create shortened URLs from long URLs with immediate persistence and zero click count initialization
- Endpoint to retrieve original URLs from short codes for redirection and increment click count
- Endpoint to return all stored short codes, their corresponding original URLs, and click counts in JSON format via GET request
- Ensure all storage operations are synchronous and complete before returning responses

## Frontend Requirements

### User Interface
- Input field for entering long URLs
- Button to generate shortened URLs
- Display the generated shortened URL to the user
- Generate and display a QR code immediately after URL shortening with clear visibility and proper sizing
- Display all URL mappings in the "All Mappings" section showing short codes, original URLs, click counts, and their corresponding QR codes
- Handle and display error messages for invalid inputs
- Provide feedback when URLs are successfully shortened

### URL Handling
- Make HTTP calls to backend for URL shortening
- Handle redirection by fetching original URLs from backend when short URLs are accessed
- Fetch and display URL mappings with click analytics in the listings
- Display appropriate messages for successful operations and errors

### QR Code Generation
- Generate QR codes for shortened URLs using a reliable QR code library that produces valid, scannable images
- QR codes must encode the complete shortened URL including the full domain and path
- Ensure QR codes render as visible images with proper contrast, sizing, and clear visual patterns that are scannable by standard QR code readers
- Implement robust error handling and validation to prevent blank, white, or empty QR code displays
- QR codes should be clearly visible in the app interface with appropriate dimensions for easy scanning
- Verify QR code generation produces actual image content that contains the encoded URL data and is compatible with standard QR code scanners
- Use a proven, well-tested QR code generation library that guarantees scanner compatibility
- Test QR code functionality to ensure generated codes work with common QR code scanning applications

## Technical Requirements
- Short codes should be unique and reasonably short
- Application should handle invalid or non-existent short codes gracefully
- All URL mappings and click analytics must be stored persistently in the backend with immediate availability
- Ensure data consistency between URL creation, click tracking, and retrieval operations
- QR codes should be generated on the frontend using a proven QR code generation library with verified scanner compatibility
- Application content and interface should be in English
