-- Easy Education Database Schema
-- Système de gestion éducative pour enseignants, inspecteurs et directeurs

-- Table des utilisateurs (base commune)
CREATE TABLE users (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    numero_emploi VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('teacher', 'inspector', 'director') NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE,
    phone VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    email_verified_at TIMESTAMP NULL,
    remember_token VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_numero_emploi (numero_emploi),
    INDEX idx_role (role),
    INDEX idx_active (is_active)
);

-- Table des communes
CREATE TABLE communes (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) UNIQUE,
    province VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_name (name),
    INDEX idx_code (code)
);

-- Table des établissements
CREATE TABLE establishments (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    code VARCHAR(50) UNIQUE,
    commune_id BIGINT UNSIGNED NOT NULL,
    type ENUM('primary', 'secondary', 'high_school') NOT NULL,
    address TEXT,
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (commune_id) REFERENCES communes(id) ON DELETE CASCADE,
    INDEX idx_commune (commune_id),
    INDEX idx_type (type),
    INDEX idx_code (code)
);

-- Table des profils enseignants
CREATE TABLE teacher_profiles (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    establishment_id BIGINT UNSIGNED NOT NULL,
    grade VARCHAR(100), -- الدرجة
    category VARCHAR(100), -- الصنف
    qualification VARCHAR(100), -- الصفة
    specialization VARCHAR(100),
    hire_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (establishment_id) REFERENCES establishments(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_establishment (user_id, establishment_id),
    INDEX idx_establishment (establishment_id),
    INDEX idx_grade (grade)
);

-- Table des profils inspecteurs
CREATE TABLE inspector_profiles (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    specialization VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user (user_id)
);

-- Table de liaison inspecteurs-communes
CREATE TABLE inspector_communes (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    inspector_id BIGINT UNSIGNED NOT NULL,
    commune_id BIGINT UNSIGNED NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (inspector_id) REFERENCES inspector_profiles(id) ON DELETE CASCADE,
    FOREIGN KEY (commune_id) REFERENCES communes(id) ON DELETE CASCADE,
    UNIQUE KEY unique_inspector_commune (inspector_id, commune_id),
    INDEX idx_inspector (inspector_id),
    INDEX idx_commune (commune_id)
);

-- Table des profils directeurs
CREATE TABLE director_profiles (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    establishment_id BIGINT UNSIGNED NOT NULL,
    appointment_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (establishment_id) REFERENCES establishments(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_establishment (user_id, establishment_id),
    INDEX idx_establishment (establishment_id)
);

-- Table des niveaux/classes
CREATE TABLE class_levels (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20),
    establishment_id BIGINT UNSIGNED NOT NULL,
    teacher_id BIGINT UNSIGNED,
    academic_year VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (establishment_id) REFERENCES establishments(id) ON DELETE CASCADE,
    FOREIGN KEY (teacher_id) REFERENCES teacher_profiles(id) ON DELETE SET NULL,
    INDEX idx_establishment (establishment_id),
    INDEX idx_teacher (teacher_id),
    INDEX idx_academic_year (academic_year)
);

-- Table des élèves
CREATE TABLE students (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    student_number VARCHAR(50),
    class_level_id BIGINT UNSIGNED NOT NULL,
    birth_date DATE,
    gender ENUM('male', 'female'),
    parent_phone VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (class_level_id) REFERENCES class_levels(id) ON DELETE CASCADE,
    INDEX idx_class_level (class_level_id),
    INDEX idx_student_number (student_number),
    INDEX idx_active (is_active)
);

-- Table des documents
CREATE TABLE documents (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    teacher_id BIGINT UNSIGNED NOT NULL,
    title VARCHAR(200) NOT NULL,
    type ENUM('cahier_journal', 'cahier_pedagogique', 'cahier_notes', 'carnet_formation', 'other') NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_name VARCHAR(200) NOT NULL,
    file_size BIGINT UNSIGNED,
    mime_type VARCHAR(100),
    description TEXT,
    academic_year VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (teacher_id) REFERENCES teacher_profiles(id) ON DELETE CASCADE,
    INDEX idx_teacher (teacher_id),
    INDEX idx_type (type),
    INDEX idx_academic_year (academic_year),
    INDEX idx_created_at (created_at)
);

-- Table du cahier journal
CREATE TABLE journal_entries (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    teacher_id BIGINT UNSIGNED NOT NULL,
    class_level_id BIGINT UNSIGNED NOT NULL,
    date DATE NOT NULL,
    start_time TIME NOT NULL,
    duration INT NOT NULL, -- en minutes
    subject VARCHAR(100),
    pedagogical_objective TEXT NOT NULL,
    content TEXT,
    remarks TEXT,
    document_id BIGINT UNSIGNED,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (teacher_id) REFERENCES teacher_profiles(id) ON DELETE CASCADE,
    FOREIGN KEY (class_level_id) REFERENCES class_levels(id) ON DELETE CASCADE,
    FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE SET NULL,
    INDEX idx_teacher_date (teacher_id, date),
    INDEX idx_class_level (class_level_id),
    INDEX idx_date (date)
);

-- Table des présences
CREATE TABLE attendances (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT UNSIGNED NOT NULL,
    teacher_id BIGINT UNSIGNED NOT NULL,
    date DATE NOT NULL,
    status ENUM('present', 'absent', 'sick', 'no_uniform') NOT NULL DEFAULT 'present',
    remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (teacher_id) REFERENCES teacher_profiles(id) ON DELETE CASCADE,
    UNIQUE KEY unique_student_date (student_id, date),
    INDEX idx_teacher_date (teacher_id, date),
    INDEX idx_status (status),
    INDEX idx_date (date)
);

-- Table des notes
CREATE TABLE grades (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT UNSIGNED NOT NULL,
    teacher_id BIGINT UNSIGNED NOT NULL,
    subject VARCHAR(100) NOT NULL,
    trimester ENUM('trim1', 'trim2', 'trim3') NOT NULL,
    homework_grade DECIMAL(4,2), -- note devoir
    test_grade DECIMAL(4,2), -- note contrôle
    exam_grade DECIMAL(4,2), -- note examen
    average DECIMAL(4,2), -- moyenne calculée
    academic_year VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (teacher_id) REFERENCES teacher_profiles(id) ON DELETE CASCADE,
    UNIQUE KEY unique_student_subject_trimester (student_id, subject, trimester, academic_year),
    INDEX idx_teacher_trimester (teacher_id, trimester),
    INDEX idx_student_trimester (student_id, trimester),
    INDEX idx_academic_year (academic_year)
);

-- Table des formations
CREATE TABLE training_records (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    teacher_id BIGINT UNSIGNED NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    training_date DATE,
    duration_hours INT,
    organizer VARCHAR(200),
    certificate_path VARCHAR(500),
    document_id BIGINT UNSIGNED,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (teacher_id) REFERENCES teacher_profiles(id) ON DELETE CASCADE,
    FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE SET NULL,
    INDEX idx_teacher (teacher_id),
    INDEX idx_training_date (training_date)
);

-- Table des sections du cahier pédagogique
CREATE TABLE pedagogical_sections (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    teacher_id BIGINT UNSIGNED NOT NULL,
    section_type ENUM('weekly_program', 'annual_distribution', 'pedagogical_inventory', 'school_plan', 'learning_segments') NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    document_id BIGINT UNSIGNED,
    academic_year VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (teacher_id) REFERENCES teacher_profiles(id) ON DELETE CASCADE,
    FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE SET NULL,
    INDEX idx_teacher_type (teacher_id, section_type),
    INDEX idx_academic_year (academic_year)
);

-- Vues pour faciliter les requêtes

-- Vue complète des enseignants avec leurs établissements
CREATE VIEW teacher_full_view AS
SELECT 
    u.id,
    u.numero_emploi,
    u.first_name,
    u.last_name,
    u.email,
    u.phone,
    u.is_active,
    tp.grade,
    tp.category,
    tp.qualification,
    tp.specialization,
    tp.hire_date,
    e.name as establishment_name,
    e.code as establishment_code,
    e.type as establishment_type,
    c.name as commune_name,
    c.province
FROM users u
JOIN teacher_profiles tp ON u.id = tp.user_id
JOIN establishments e ON tp.establishment_id = e.id
JOIN communes c ON e.commune_id = c.id
WHERE u.role = 'teacher';

-- Vue des inspecteurs avec leurs communes
CREATE VIEW inspector_full_view AS
SELECT 
    u.id,
    u.numero_emploi,
    u.first_name,
    u.last_name,
    u.email,
    u.phone,
    u.is_active,
    ip.specialization,
    GROUP_CONCAT(c.name SEPARATOR ', ') as communes,
    GROUP_CONCAT(c.id SEPARATOR ',') as commune_ids
FROM users u
JOIN inspector_profiles ip ON u.id = ip.user_id
LEFT JOIN inspector_communes ic ON ip.id = ic.inspector_id
LEFT JOIN communes c ON ic.commune_id = c.id
WHERE u.role = 'inspector'
GROUP BY u.id, ip.id;

-- Vue des directeurs avec leurs établissements
CREATE VIEW director_full_view AS
SELECT 
    u.id,
    u.numero_emploi,
    u.first_name,
    u.last_name,
    u.email,
    u.phone,
    u.is_active,
    dp.appointment_date,
    e.name as establishment_name,
    e.code as establishment_code,
    e.type as establishment_type,
    c.name as commune_name,
    c.province
FROM users u
JOIN director_profiles dp ON u.id = dp.user_id
JOIN establishments e ON dp.establishment_id = e.id
JOIN communes c ON e.commune_id = c.id
WHERE u.role = 'director';
