-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Хост: 127.0.0.1
-- Время создания: Дек 16 2026 г., 05:06
-- Версия сервера: 10.4.32-MariaDB
-- Версия PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- База данных: `beauty_salon`
--

-- --------------------------------------------------------

--
-- Структура таблицы `appointments`
--

CREATE TABLE `appointments` (
  `id` int(11) NOT NULL,
  `master_id` int(11) NOT NULL,
  `client_id` int(11) NOT NULL,
  `service_id` int(11) NOT NULL,
  `start_time` datetime NOT NULL,
  `end_time` datetime NOT NULL,
  `status` enum('active','completed','cancelled') DEFAULT 'active'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Дамп данных таблицы `appointments`
--

INSERT INTO `appointments` (`id`, `master_id`, `client_id`, `service_id`, `start_time`, `end_time`, `status`) VALUES
(1, 3, 1, 2, '2026-12-13 09:00:00', '2026-12-13 10:30:00', 'completed'),
(2, 3, 1, 3, '2027-12-14 09:00:00', '2027-12-14 09:30:00', 'active'),
(3, 5, 1, 3, '2027-12-26 14:30:00', '2027-12-26 15:00:00', 'active');

-- --------------------------------------------------------

--
-- Структура таблицы `masters`
--

CREATE TABLE `masters` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Дамп данных таблицы `masters`
--

INSERT INTO `masters` (`id`, `user_id`) VALUES
(3, 3),
(4, 6),
(5, 7);

-- --------------------------------------------------------

--
-- Структура таблицы `master_schedules`
--

CREATE TABLE `master_schedules` (
  `id` int(11) NOT NULL,
  `master_id` int(11) NOT NULL,
  `work_date` date NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Дамп данных таблицы `master_schedules`
--

INSERT INTO `master_schedules` (`id`, `master_id`, `work_date`, `start_time`, `end_time`) VALUES
(3, 3, '2026-12-13', '09:00:00', '18:00:00'),
(4, 3, '2027-12-14', '09:00:00', '18:00:00'),
(5, 4, '2027-12-25', '09:00:00', '20:00:00'),
(6, 5, '2027-12-26', '09:00:00', '20:00:00'),
(7, 3, '2026-01-29', '09:00:00', '18:00:00'),
(8, 4, '2027-01-28', '09:00:00', '18:00:00');

-- --------------------------------------------------------

--
-- Структура таблицы `master_services`
--

CREATE TABLE `master_services` (
  `master_id` int(11) NOT NULL,
  `service_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Дамп данных таблицы `master_services`
--

INSERT INTO `master_services` (`master_id`, `service_id`) VALUES
(3, 1),
(3, 2),
(3, 3),
(4, 4),
(4, 5),
(4, 6),
(5, 3),
(5, 6),
(5, 7);

-- --------------------------------------------------------

--
-- Структура таблицы `services`
--

CREATE TABLE `services` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `duration` int(11) NOT NULL,
  `description` text DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `image` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Дамп данных таблицы `services`
--

INSERT INTO `services` (`id`, `name`, `duration`, `description`, `price`, `image`) VALUES
(1, 'Педикюр', 60, '', 800.00, ''),
(2, 'Маникюр', 90, '', 1200.00, '/uploads/images/24624a55-b4d9-4a8c-99a7-1b3fcbb718c7.jpg'),
(3, 'Укладка волос', 30, 'Быстрая укладка женских волос', 600.00, '/uploads/images/b6e22e82-d91c-47e5-a09f-ae49097d2346.jpg'),
(4, 'Эпиляция', 120, 'Эпиляция выбранных зон', 1800.00, NULL),
(5, 'Full-Body массаж', 150, 'Массаж всего тела', 4500.00, '/uploads/images/db94cfaa-8a2a-4374-8508-89dc5f31bb90.jpg'),
(6, 'Брови и ресницы', 60, '', 900.00, '/uploads/images/c24c7047-b99d-49f8-9943-0723ce291bd4.jpg'),
(7, 'Услуга парикмахера', 60, 'Цена от 600 рублей', 600.00, '/uploads/images/dce98c7f-c4d1-4f5c-a8a4-19c106c0eb42.jpg');

-- --------------------------------------------------------

--
-- Структура таблицы `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `password` varchar(150) NOT NULL,
  `role` enum('admin','client','master') NOT NULL DEFAULT 'client',
  `name` varchar(100) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `mail` varchar(100) DEFAULT NULL,
  `avatar` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Дамп данных таблицы `users`
--

INSERT INTO `users` (`id`, `username`, `password`, `role`, `name`, `phone`, `mail`, `avatar`) VALUES
(1, 'DefaultUser', '$2b$10$Lyx.naPC1l0D/Yr1I8bbLuMSUO0iOGz6Ip/y7oiGbBxdjNwtfl1Ny', 'client', 'DefaultUser', '89145555', NULL, NULL),
(2, 'Admin', '$2b$10$.0alvtxuOCxOUzTUx4CgXO.sNHAHaLXukKIjsTusnX/WKg.c4VSbm', 'admin', 'Admin', NULL, NULL, NULL),
(3, 'FirstMaster', '$2b$10$d95wHARAjFhro//8KFRVHOt4NMsnerSKpIrlQ3uhYchoOn9FLBHb2', 'master', 'Белокаменев Дмитрий Васильевич', NULL, NULL, '/uploads/images/3138d8cd-8844-4e07-a74f-df388b5e908c.jpg'),
(4, 'Nobody', '$2b$10$1Gth5k9R2P13ewWjNDRbSeEPHs/bjgjTUoPk8eMA60D.9qhFOjc7G', 'client', 'Nobody', NULL, NULL, NULL),
(5, 'CandidateMaster', '$2b$10$LU8jMZep/uJQI6ezkHfm2.kcS8xslmjunX/fWd2GWESKeQzrgElr6', 'client', 'Брусков Федор Олегович', NULL, 'candidatemaster123@mail.ru', NULL),
(6, 'SecondMaster', '$2b$10$sxBwMb3P53XLAsSJLjQmQuhYkISwbn.BpioTHIFbQyscFzKOgF0Yq', 'master', 'Вязко Ирина Кирилловна', NULL, NULL, NULL),
(7, 'ThirdMaster', '$2b$10$SjJOgRDyO5etlDVi3TV8eO9BHwghY2WyX8DS0k0oUSf6yLwkapzwq', 'master', 'Измайлова Татьяна Викторовна', NULL, NULL, NULL);

--
-- Индексы сохранённых таблиц
--

--
-- Индексы таблицы `appointments`
--
ALTER TABLE `appointments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `master_id` (`master_id`),
  ADD KEY `client_id` (`client_id`),
  ADD KEY `service_id` (`service_id`);

--
-- Индексы таблицы `masters`
--
ALTER TABLE `masters`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`);

--
-- Индексы таблицы `master_schedules`
--
ALTER TABLE `master_schedules`
  ADD PRIMARY KEY (`id`),
  ADD KEY `master_id` (`master_id`);

--
-- Индексы таблицы `master_services`
--
ALTER TABLE `master_services`
  ADD PRIMARY KEY (`master_id`,`service_id`),
  ADD UNIQUE KEY `master_services_master_id_service_id_unique` (`master_id`,`service_id`),
  ADD KEY `service_id` (`service_id`);

--
-- Индексы таблицы `services`
--
ALTER TABLE `services`
  ADD PRIMARY KEY (`id`);

--
-- Индексы таблицы `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`);

--
-- AUTO_INCREMENT для сохранённых таблиц
--

--
-- AUTO_INCREMENT для таблицы `appointments`
--
ALTER TABLE `appointments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT для таблицы `masters`
--
ALTER TABLE `masters`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT для таблицы `master_schedules`
--
ALTER TABLE `master_schedules`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT для таблицы `services`
--
ALTER TABLE `services`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT для таблицы `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- Ограничения внешнего ключа сохраненных таблиц
--

--
-- Ограничения внешнего ключа таблицы `appointments`
--
ALTER TABLE `appointments`
  ADD CONSTRAINT `appointments_ibfk_1` FOREIGN KEY (`master_id`) REFERENCES `masters` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `appointments_ibfk_2` FOREIGN KEY (`client_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `appointments_ibfk_3` FOREIGN KEY (`service_id`) REFERENCES `services` (`id`) ON DELETE NO ACTION ON UPDATE CASCADE;

--
-- Ограничения внешнего ключа таблицы `masters`
--
ALTER TABLE `masters`
  ADD CONSTRAINT `masters_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Ограничения внешнего ключа таблицы `master_schedules`
--
ALTER TABLE `master_schedules`
  ADD CONSTRAINT `master_schedules_ibfk_1` FOREIGN KEY (`master_id`) REFERENCES `masters` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Ограничения внешнего ключа таблицы `master_services`
--
ALTER TABLE `master_services`
  ADD CONSTRAINT `master_services_ibfk_1` FOREIGN KEY (`master_id`) REFERENCES `masters` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `master_services_ibfk_2` FOREIGN KEY (`service_id`) REFERENCES `services` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
