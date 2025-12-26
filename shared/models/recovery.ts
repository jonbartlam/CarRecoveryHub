export interface ILocation {
  longitude: number;
  latitude: number;
  friendlyName?: string;
  what3words?: string;
}

export interface IRecovery {
  _id?: string;
  source: ILocation;
  destination: ILocation;
  regNumber: string;
  vehicleFuelType: string;
  vehicleWeight: string;
  price: string;
  assignedDriverId: string | null;
  status: "new" | "assigned" | "in-progress" | "completed";
}
