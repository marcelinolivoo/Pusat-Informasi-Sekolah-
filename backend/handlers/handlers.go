package handlers

import (
	"context"
	"fmt"
	"pusat-informasi-sekolah-backend/models"
	"pusat-informasi-sekolah-backend/repository"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
	"github.com/xuri/excelize/v2"
)

type SchoolHandler struct {
	repo *repository.SchoolRepository
}

func NewSchoolHandler(repo *repository.SchoolRepository) *SchoolHandler {
	return &SchoolHandler{repo: repo}
}

// Handler Kegiatan Pagi Lapangan
func (h *SchoolHandler) GetKegiatanPagi(c *fiber.Ctx) error {
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	data, err := h.repo.GetAllKegiatanPagi(ctx)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"success": false,
			"message": "Gagal mengambil data kegiatan pagi",
			"error":   err.Error(),
		})
	}
	return c.JSON(fiber.Map{
		"success": true,
		"data":    data,
	})
}

func (h *SchoolHandler) CreateKegiatanPagi(c *fiber.Ctx) error {
	var item models.KegiatanPagi
	if err := c.BodyParser(&item); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"success": false,
			"message": "Payload JSON tidak valid",
		})
	}

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := h.repo.CreateKegiatanPagi(ctx, &item); err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"success": false,
			"message": "Gagal menyimpan jadwal kegiatan pagi",
			"error":   err.Error(),
		})
	}

	return c.Status(fiber.StatusCreated).JSON(fiber.Map{
		"success": true,
		"message": "Jadwal kegiatan pagi berhasil ditambahkan",
		"data":    item,
	})
}

func (h *SchoolHandler) UpdateKegiatanPagi(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := uuid.Parse(idParam)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"success": false,
			"message": "Format UUID tidak valid",
		})
	}

	var item models.KegiatanPagi
	if err := c.BodyParser(&item); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"success": false,
			"message": "Payload JSON tidak valid",
		})
	}
	item.ID = id

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := h.repo.UpdateKegiatanPagi(ctx, &item); err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"success": false,
			"message": "Gagal memperbarui data kegiatan pagi",
			"error":   err.Error(),
		})
	}

	return c.JSON(fiber.Map{
		"success": true,
		"message": "Data kegiatan pagi berhasil diperbarui",
		"data":    item,
	})
}

func (h *SchoolHandler) DeleteKegiatanPagi(c *fiber.Ctx) error {
	idParam := c.Params("id")
	id, err := uuid.Parse(idParam)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"success": false,
			"message": "Format UUID tidak valid",
		})
	}

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := h.repo.DeleteKegiatanPagi(ctx, id); err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{
			"success": false,
			"message": "Gagal menghapus kegiatan pagi",
			"error":   err.Error(),
		})
	}

	return c.JSON(fiber.Map{
		"success": true,
		"message": "Data kegiatan pagi berhasil dihapus",
	})
}

// Handler Export Excel Server-Side (Excelize)
func (h *SchoolHandler) ExportKegiatanPagiExcel(c *fiber.Ctx) error {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	data, err := h.repo.GetAllKegiatanPagi(ctx)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}

	f := excelize.NewFile()
	sheetName := "Kegiatan Pagi Lapangan"
	f.SetSheetName("Sheet1", sheetName)

	// Headers
	headers := []string{"No", "Hari", "Waktu", "Nama Kegiatan", "Jenis", "Pembina", "Kelas Petugas", "Seragam", "Lokasi", "Status"}
	for colIdx, header := range headers {
		cell, _ := excelize.CoordinatesToCellName(colIdx+1, 1)
		f.SetCellValue(sheetName, cell, header)
	}

	// Data rows
	for rowIdx, item := range data {
		r := rowIdx + 2
		f.SetCellValue(sheetName, fmt.Sprintf("A%d", r), rowIdx+1)
		f.SetCellValue(sheetName, fmt.Sprintf("B%d", r), item.Hari)
		f.SetCellValue(sheetName, fmt.Sprintf("C%d", r), fmt.Sprintf("%s - %s", item.WaktuMulai, item.WaktuSelesai))
		f.SetCellValue(sheetName, fmt.Sprintf("D%d", r), item.NamaKegiatan)
		f.SetCellValue(sheetName, fmt.Sprintf("E%d", r), item.JenisKegiatan)
		f.SetCellValue(sheetName, fmt.Sprintf("F%d", r), item.Pembina)
		f.SetCellValue(sheetName, fmt.Sprintf("G%d", r), item.KelasPetugas)
		f.SetCellValue(sheetName, fmt.Sprintf("H%d", r), item.Seragam)
		f.SetCellValue(sheetName, fmt.Sprintf("I%d", r), item.Lokasi)
		f.SetCellValue(sheetName, fmt.Sprintf("J%d", r), item.Status)
	}

	c.Set("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
	c.Set("Content-Disposition", "attachment; filename=Jadwal_Kegiatan_Pagi.xlsx")
	return f.Write(c.Response().BodyWriter())
}
