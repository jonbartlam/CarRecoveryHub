import { type Request, type Response } from "express";
import { Recovery } from "../models/recovery.js";
import type { IRecovery, ILocation } from "../../../shared/models/recovery.js";

const WHAT3WORDS_API_KEY = process.env.WHAT3WORDS_API_KEY;

// Function to convert coordinates to what3words
async function coordinatesToWhat3Words(
  lat: number,
  lng: number
): Promise<string> {
  try {
    // const response = await fetch(
    //   `https://api.what3words.com/v3/convert-to-3wa?coordinates=${lat},${lng}&key=${WHAT3WORDS_API_KEY}`
    // );
    // const data = await response.json();

    const data = { words: "mocked.word.example" }; // Mocked response for demonstration

    if (data.words) {
      return data.words;
    } else {
      throw new Error("Failed to convert coordinates to what3words");
    }
  } catch (error) {
    console.error("Error converting coordinates to what3words:", error);
    throw error;
  }
}

export const createRecovery = async (req: Request, res: Response) => {
  try {
    const recoveryRequest: Partial<IRecovery> = req.body;

    // Validate required fields
    const {
      source,
      destination,
      regNumber,
      vehicleFuelType,
      vehicleWeight,
      price,
    } = recoveryRequest;
    if (
      !source ||
      !destination ||
      !regNumber ||
      !vehicleFuelType ||
      !vehicleWeight ||
      !price
    ) {
      return res.status(400).json({
        error:
          "Missing required fields: source, destination, regNumber, vehicleFuelType, vehicleWeight, price",
      });
    }

    // Convert coordinates to what3words
    const [sourceWhat3Words, destinationWhat3Words] = await Promise.all([
      coordinatesToWhat3Words(source.latitude, source.longitude),
      coordinatesToWhat3Words(destination.latitude, destination.longitude),
    ]);

    // Construct proper IRecovery object with what3words
    const recoveryData: Partial<IRecovery> = {
      source: {
        longitude: source.longitude,
        latitude: source.latitude,
        what3words: sourceWhat3Words,
      } as ILocation,
      destination: {
        longitude: destination.longitude,
        latitude: destination.latitude,
        what3words: destinationWhat3Words,
      } as ILocation,
      regNumber,
      vehicleFuelType,
      vehicleWeight,
      price,
      assignedDriverId: null,
      status: "new",
    };

    // Create new recovery
    const recovery = new Recovery(recoveryData);
    const savedRecovery = await recovery.save();

    res.status(201).json({
      message: "Recovery created successfully",
      recovery: savedRecovery,
    });
  } catch (error) {
    console.error("Error creating recovery:", error);
    res.status(500).json({
      error: "Internal server error",
    });
  }
};

export const getUnassignedRecoveries = async (req: Request, res: Response) => {
  try {
    const recoveries = await Recovery.find({ status: "new" });
    res.status(200).json(recoveries);
  } catch (error) {
    console.error("Error fetching recoveries:", error);
    res.status(500).json({
      error: "Internal server error",
    });
  }
};

export const getRecoveryById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const recovery = await Recovery.findById(id);

    if (!recovery) {
      return res.status(404).json({
        error: "Recovery not found",
      });
    }

    res.status(200).json(recovery);
  } catch (error) {
    console.error("Error fetching recovery:", error);
    res.status(500).json({
      error: "Internal server error",
    });
  }
};
