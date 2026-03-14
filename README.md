# Event Registration API

A simple RESTful API for managing event registrations for a society website. Built with Node.js, Express, and JSON file storage.

## Features

- ✅ Register participants for events
- ✅ Fetch all registrations with filtering options
- ✅ Input validation (name, email format, event name)
- ✅ Duplicate registration prevention
- ✅ Data persistence using JSON file
- ✅ Health check endpoint
- ✅ CORS enabled for cross-origin requests

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Storage**: JSON file (data/registrations.json)
- **Dependencies**:
  - express - Web framework
  - body-parser - Parse request bodies
  - cors - Enable CORS
  - uuid - Generate unique IDs

## Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)

## Also added gitignore to ignore nodemodulus because it have 50MB-200MB storage
