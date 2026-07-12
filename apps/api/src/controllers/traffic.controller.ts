import type { Request, Response } from 'express';
import * as trafficService from '../services/traffic.service';
import type {
  CreateDetectionInput,
  ListQueryInput,
  UpdateDetectionInput,
} from '../validation/traffic.schemas';

export async function getByCountry(_req: Request, res: Response) {
  const data = await trafficService.getByCountry();
  res.json({ data });
}

export async function getByVehicleType(_req: Request, res: Response) {
  const data = await trafficService.getByVehicleType();
  res.json({ data });
}

export async function list(req: Request, res: Response) {
  const query = req.query as unknown as ListQueryInput;
  const result = await trafficService.listDetections(query);
  res.json(result);
}

export async function create(req: Request, res: Response) {
  const body = req.body as CreateDetectionInput;
  const detection = await trafficService.createDetection(body);
  res.status(201).json({ data: detection });
}

export async function update(req: Request, res: Response) {
  const body = req.body as UpdateDetectionInput;
  const detection = await trafficService.updateDetection(req.params.id, body);
  res.json({ data: detection });
}
