import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const EXTENSIONS: Record<string, string> = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
};

@Injectable()
export class UploadService {
    private readonly imagesDir = join(process.cwd(), 'uploads', 'images');

    // Имя метода изменено на saveImage
    async saveImage(file: Express.Multer.File): Promise<string> {
        const fileName = `${randomUUID()}${EXTENSIONS[file.mimetype] ?? '.jpg'}`;
        await mkdir(this.imagesDir, { recursive: true });
        await writeFile(join(this.imagesDir, fileName), file.buffer);
        return `/uploads/images/${fileName}`;
    }

    async removeImage(url: string | null | undefined): Promise<void> {
        if (!url || !url.startsWith('/uploads/images/')) {
            return;
        }
        const fileName = url.split('/').pop()!;
        try {
            await unlink(join(this.imagesDir, fileName));
        } catch {
            // файл уже удалён — ничего не делаем
        }
    }
}