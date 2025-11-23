# Shield 360 - Project Overview

## Project Name
**Shield 360**

## Problem Statement

Children face numerous safety challenges in today's digital and physical world, including cyberbullying, online predators, and lack of awareness about personal safety. Parents and educators struggle to monitor children's well-being in real-time and provide immediate support during emergencies. There is a critical need for a comprehensive platform that combines education, emotional support, and emergency response capabilities to protect and empower children.

## Main Objectives

1. **Educate and Empower**: Provide interactive educational content and quizzes to increase children's awareness of safety issues
2. **Real-Time Protection**: Enable instant emergency alerts (SOS) that notify parents and teachers immediately when a child needs help
3. **Emotional Support**: Offer AI-powered conversational support through a friendly chatbot to help children express concerns and seek guidance
4. **Progress Monitoring**: Allow parents and teachers to track children's learning progress and emotional well-being through secure dashboards
5. **Secure Communication**: Ensure all interactions are encrypted and protected with role-based access control

## Key Features

### For Children
- **AI Chatbot (Sparkle)**: Interactive, trauma-informed AI assistant for emotional support and safety guidance
- **Educational Quizzes**: Interactive safety awareness quizzes with progress tracking
- **SOS Emergency Button**: One-click emergency alert system that instantly notifies linked parents/teachers
- **Emotion Detection**: Real-time emotion analysis during chat interactions
- **Voice Input**: Support for voice-based communication with the chatbot

### For Parents & Teachers
- **Real-Time SOS Alerts**: Instant notifications via WebSocket when a child triggers an emergency alert
- **Progress Dashboard**: View children's quiz performance, chat history, and emotional patterns
- **Secure Access**: Role-based access control ensuring only authorized adults can view child data
- **News & Awareness Content**: Access to curated safety articles and educational resources

### Platform Features
- **Multi-Role System**: Separate interfaces for Children, Parents, and Teachers
- **Encrypted Storage**: All chat logs encrypted with AES-256-GCM before storage
- **Real-Time Communication**: WebSocket-based instant messaging and alert system
- **Responsive Design**: Modern, user-friendly interface built with React and Tailwind CSS

## Technologies Used

### Frontend
- **React.js 19**: Component-based UI library for building interactive user interfaces
- **Vite**: Fast build tool and development server with hot module replacement
- **Tailwind CSS**: Utility-first CSS framework for responsive, modern styling
- **React Router**: Client-side routing for single-page application navigation
- **Axios**: HTTP client for API communication
- **Socket.io Client**: Real-time bidirectional communication for SOS alerts

### Backend
- **Django 5.2**: Python web framework for quiz management and content delivery
- **Node.js/Express**: JavaScript runtime and framework for AI chatbot and real-time features
- **SQLite**: Lightweight relational database for quiz data and user management
- **MongoDB**: NoSQL database for chat logs, user sessions, and real-time data

### AI & Services
- **OpenAI GPT-3.5/GPT-4**: Large language model for conversational AI support
- **Google Gemini API**: Alternative AI model for chatbot responses
- **WebSocket**: Real-time bidirectional communication protocol

### Security & Authentication
- **JWT (JSON Web Tokens)**: Secure token-based authentication
- **bcrypt**: Password hashing for secure credential storage
- **AES-256-GCM Encryption**: Advanced encryption standard for protecting sensitive chat data
- **Role-Based Access Control (RBAC)**: Granular permissions for different user roles

## Expected Outcome

Shield 360 aims to create a comprehensive child safety ecosystem that:

1. **Increases Safety Awareness**: Through interactive quizzes and educational content, children learn critical safety concepts in an engaging manner

2. **Provides Immediate Support**: The AI chatbot offers 24/7 emotional support and guidance, helping children navigate difficult situations

3. **Enables Rapid Response**: The SOS alert system ensures parents and teachers can respond immediately to emergencies, potentially saving lives

4. **Builds Trust and Communication**: Secure, encrypted communication channels encourage children to express concerns without fear

5. **Empowers Stakeholders**: Parents and teachers gain insights into children's well-being through progress tracking and real-time monitoring

6. **Scalable Solution**: The modular architecture allows for future enhancements such as machine learning-based threat detection, integration with school systems, and expanded educational content

## Impact

By combining education, technology, and real-time communication, Shield 360 creates a safety net that protects children while empowering them with knowledge and support. The platform bridges the gap between children's need for help and adults' ability to provide immediate assistance, making the digital and physical world safer for the next generation.

